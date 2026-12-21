package main

import (
	"bufio"
	"bytes"
	"crypto/rsa"
	"crypto/tls"
	"crypto/x509"
	_ "embed"
	"encoding/asn1"
	"errors"
	"io"
	"net"
	"net/http"
	"regexp"
	"software.sslmate.com/src/go-pkcs12"
	"strconv"
	"strings"
	"syscall/js"
	"time"
)

//go:embed roots.pem
var roots []byte

const host = "www1.nfe.fazenda.gov.br"

type pipe struct {
	net.Conn
	in  chan []byte
	buf bytes.Buffer
}

func (p *pipe) Read(b []byte) (int, error) {
	if p.buf.Len() == 0 {
		d := <-p.in
		if len(d) == 0 {
			return 0, io.EOF
		}
		p.buf.Write(d)
	}
	return p.buf.Read(b)
}
func (p *pipe) Write(b []byte) (int, error) {
	v := js.Global().Get("Uint8Array").New(len(b))
	js.CopyBytesToJS(v, b)
	if !js.Global().Call("forward", v).Bool() {
		return 0, io.ErrClosedPipe
	}
	return len(b), nil
}
func (p *pipe) Close() error   { return nil }
func fromJS(v js.Value) []byte { b := make([]byte, v.Length()); js.CopyBytesToGo(b, v); return b }
func unlock(j js.Value) (string, error) {
	b := fromJS(j.Get("data"))
	defer clear(b)
	priv, leaf, chain, err := pkcs12.DecodeChain(b, j.Get("pass").String())
	if err != nil {
		return "", errors.New("Não foi possível abrir o A1. Confira o arquivo e a senha.")
	}
	now := time.Now()
	if now.Before(leaf.NotBefore) || now.After(leaf.NotAfter) {
		return "", errors.New("O certificado está vencido ou ainda não entrou em vigor.")
	}
	key, ok := priv.(*rsa.PrivateKey)
	if !ok || !key.PublicKey.Equal(leaf.PublicKey) {
		return "", errors.New("Use um certificado A1 RSA válido com a chave privada correspondente.")
	}
	cert := tls.Certificate{Certificate: [][]byte{leaf.Raw}, PrivateKey: key, Leaf: leaf}
	for _, c := range chain {
		if !bytes.Equal(c.RawIssuer, c.RawSubject) {
			cert.Certificate = append(cert.Certificate, c.Raw)
		}
	}
	holder, err := identity(leaf)
	if err != nil {
		return "", err
	}
	credential = &cert
	document = holder
	return leaf.Subject.CommonName, nil
}

var credential *tls.Certificate
var document string
var active *pipe

func identity(leaf *x509.Certificate) (string, error) {
	var cpf, cnpj string
	for _, ext := range leaf.Extensions {
		if !ext.Id.Equal(asn1.ObjectIdentifier{2, 5, 29, 17}) {
			continue
		}
		var seq asn1.RawValue
		if _, err := asn1.Unmarshal(ext.Value, &seq); err != nil || seq.Tag != 16 {
			continue
		}
		for raw := seq.Bytes; len(raw) > 0; {
			var name asn1.RawValue
			rest, err := asn1.Unmarshal(raw, &name)
			if err != nil {
				break
			}
			raw = rest
			if name.Class != 2 || name.Tag != 0 {
				continue
			}
			var oid asn1.ObjectIdentifier
			rem, err := asn1.Unmarshal(name.Bytes, &oid)
			if err != nil {
				continue
			}
			var wrapper, val asn1.RawValue
			if _, err = asn1.Unmarshal(rem, &wrapper); err != nil || wrapper.Class != 2 || wrapper.Tag != 0 {
				continue
			}
			if _, err = asn1.Unmarshal(wrapper.Bytes, &val); err != nil {
				continue
			}
			str := string(val.Bytes)
			if oid.Equal(asn1.ObjectIdentifier{2, 16, 76, 1, 3, 3}) && regexp.MustCompile("^[A-Z0-9]{12}[0-9]{2}$").MatchString(str) {
				cnpj = str
			}
			if oid.Equal(asn1.ObjectIdentifier{2, 16, 76, 1, 3, 1}) && len(str) >= 19 && regexp.MustCompile("^[0-9]{19}$").MatchString(str[:19]) {
				cpf = str[8:19]
			}
		}
	}
	if cnpj != "" {
		return cnpj, nil
	}
	if cpf != "" {
		return cpf, nil
	}
	return "", errors.New("CPF/CNPJ do titular não localizado nos campos ICP-Brasil do certificado.")
}
func query(p *pipe, j js.Value) (string, error) {
	if credential == nil || time.Now().After(credential.Leaf.NotAfter) {
		return "", errors.New("Desbloqueie um certificado válido.")
	}
	cert := *credential
	key := j.Get("key").String()
	if !regexp.MustCompile("^[0-9]{6}[A-Z0-9]{12}[0-9]{26}$").MatchString(key) {
		return "", errors.New("Chave inválida.")
	}
	tag := "CNPJ"
	if len(document) == 11 {
		tag = "CPF"
	}
	body := `<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"><soap:Body><nfeDistDFeInteresse xmlns="http://www.portalfiscal.inf.br/nfe/wsdl/NFeDistribuicaoDFe"><nfeDadosMsg><distDFeInt xmlns="http://www.portalfiscal.inf.br/nfe" versao="1.01"><tpAmb>1</tpAmb><` + tag + `>` + document + `</` + tag + `><consChNFe><chNFe>` + key + `</chNFe></consChNFe></distDFeInt></nfeDadosMsg></nfeDistDFeInteresse></soap:Body></soap:Envelope>`
	pool := x509.NewCertPool()
	pool.AppendCertsFromPEM(roots)
	c := tls.Client(p, &tls.Config{ServerName: host, RootCAs: pool, MinVersion: tls.VersionTLS12, Certificates: []tls.Certificate{cert}})
	js.Global().Call("connectRelay")
	if err := c.Handshake(); err != nil {
		return "", errors.New("A conexão segura com a Sefaz falhou. Confira o A1 e a conexão de internet.")
	}
	req := "POST /NFeDistribuicaoDFe/NFeDistribuicaoDFe.asmx HTTP/1.1\r\nHost: " + host + "\r\nContent-Type: application/soap+xml; charset=utf-8; action=\"http://www.portalfiscal.inf.br/nfe/wsdl/NFeDistribuicaoDFe/nfeDistDFeInteresse\"\r\nConnection: close\r\nContent-Length: " + strconv.Itoa(len(body)) + "\r\n\r\n" + body
	if _, err := io.WriteString(c, req); err != nil {
		return "", errors.New("Não foi possível enviar a consulta.")
	}
	r, err := http.ReadResponse(bufio.NewReader(c), &http.Request{Method: "POST"})
	if err != nil {
		return "", errors.New("A Sefaz encerrou a conexão. Verifique o certificado e a cadeia de certificação.")
	}
	defer r.Body.Close()
	if r.StatusCode != 200 {
		return "", errors.New("Sefaz HTTP " + strconv.Itoa(r.StatusCode) + ". Confira se o A1 é válido e autorizado para esta consulta.")
	}
	data, err := io.ReadAll(io.LimitReader(r.Body, 10000000))
	if err != nil || !strings.Contains(string(data), "retDistDFeInt") {
		return "", errors.New("Resposta da Sefaz incompleta ou inválida.")
	}
	return string(data), nil
}
func main() {
	js.Global().Set("receiveTLS", js.FuncOf(func(_ js.Value, a []js.Value) any {
		if active != nil {
			active.in <- fromJS(a[0])
		}
		return nil
	}))
	js.Global().Set("unlockA1", js.FuncOf(func(_ js.Value, a []js.Value) any {
		go func() {
			defer func() {
				if recover() != nil {
					js.Global().Call("unlocked", "", "Falha na leitura do A1.")
				}
			}()
			name, err := unlock(a[0])
			msg := ""
			if err != nil {
				msg = err.Error()
			}
			js.Global().Call("unlocked", name, msg)
		}()
		return nil
	}))
	js.Global().Set("beginTLS", js.FuncOf(func(_ js.Value, a []js.Value) any {
		if active != nil {
			return nil
		}
		p := &pipe{in: make(chan []byte, 1024)}
		active = p
		go func() {
			defer func() {
				active = nil
				if recover() != nil {
					js.Global().Call("finish", "", "Falha no processamento seguro.")
				}
			}()
			data, err := query(p, a[0])
			msg := ""
			if err != nil {
				msg = err.Error()
			}
			js.Global().Call("finish", data, msg)
		}()
		return nil
	}))
	select {}
}
