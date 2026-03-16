// ============================================================
//  Backend Vercel — Proxy seguro para API Asaas
//  IRPF 2026 — Sócrates de Sousa Lelis | CRC/BA 029309
// ============================================================

const ASAAS_API  = "https://api-sandbox.asaas.com/v3";
const API_KEY    = process.env.ASAAS_API_KEY;
const ALLOWED_ORIGIN = process.env.FRONTEND_URL || "*";

// ── Notificações ──────────────────────────────────────────────
const CONTADOR_WHATS = "5574999558363";
const CONTADOR_EMAIL = "socrateslelis27@gmail.com";

// ── CORS helper ───────────────────────────────────────────────
function cors(res) {
  res.setHeader("Access-Control-Allow-Origin", ALLOWED_ORIGIN);
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

// ── Chamada à API Asaas ───────────────────────────────────────
async function asaas(method, path, body) {
  const resp = await fetch(ASAAS_API + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      "access_token": API_KEY,
      "User-Agent": "IRPF2026-Socrates/1.0"
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await resp.json();
  if (!resp.ok) {
    const msg = data?.errors?.[0]?.description || data?.message || `Erro ${resp.status}`;
    throw new Error(msg);
  }
  return data;
}

// ── Roteador principal ────────────────────────────────────────
export default async function handler(req, res) {
  cors(res);

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  const { action } = req.query;

  try {
    // ── 1. Criar / buscar cliente ──────────────────────────────
    if (action === "criar-cliente") {
      const { nome, cpf, email, telefone } = req.body;

      // tenta buscar cliente existente pelo CPF
      let customerId = null;
      try {
        const lista = await asaas("GET", `/customers?cpfCnpj=${cpf}&limit=1`);
        if (lista.data && lista.data.length > 0) {
          customerId = lista.data[0].id;
        }
      } catch (_) {}

      if (!customerId) {
        const cli = await asaas("POST", "/customers", {
          name:        nome,
          cpfCnpj:     cpf,
          email:       email,
          mobilePhone: telefone
        });
        customerId = cli.id;
      }

      return res.status(200).json({ customerId });
    }

    // ── 2. Criar cobrança PIX ──────────────────────────────────
    if (action === "cobrar-pix") {
      const { customerId, valor, descricao } = req.body;

      const due = new Date();
      due.setDate(due.getDate() + 1);

      const pag = await asaas("POST", "/payments", {
        customer:    customerId,
        billingType: "PIX",
        value:       valor,
        dueDate:     due.toISOString().split("T")[0],
        description: descricao
      });

      // QR Code dinâmico
      const qr = await asaas("GET", `/payments/${pag.id}/pixQrCode`);

      return res.status(200).json({
        paymentId:    pag.id,
        encodedImage: qr.encodedImage,
        payload:      qr.payload,
        expirationDate: qr.expirationDate
      });
    }

    // ── 3. Criar cobrança Cartão (retorna invoiceUrl) ──────────
    if (action === "cobrar-cartao") {
      const { customerId, valor, descricao } = req.body;

      const due = new Date();
      due.setDate(due.getDate() + 1);

      const pag = await asaas("POST", "/payments", {
        customer:    customerId,
        billingType: "CREDIT_CARD",
        value:       valor,
        dueDate:     due.toISOString().split("T")[0],
        description: descricao
      });

      return res.status(200).json({
        paymentId:  pag.id,
        invoiceUrl: pag.invoiceUrl
      });
    }

    // ── 4. Verificar status do pagamento (polling PIX) ─────────
    if (action === "status-pagamento") {
      const { paymentId } = req.query;
      const pag = await asaas("GET", `/payments/${paymentId}`);

      // Se pago, manda notificações
      if (pag.status === "RECEIVED" || pag.status === "CONFIRMED") {
        await notificarContador(pag);
      }

      return res.status(200).json({ status: pag.status, value: pag.value });
    }

    // ── 5. Webhook Asaas (confirmação automática) ──────────────
    if (action === "webhook") {
      const { event, payment } = req.body;
      if (event === "PAYMENT_RECEIVED" || event === "PAYMENT_CONFIRMED") {
        await notificarContador(payment);
      }
      return res.status(200).json({ received: true });
    }

    res.status(404).json({ error: "Ação não encontrada" });

  } catch (err) {
    console.error("Erro:", err.message);
    res.status(500).json({ error: err.message });
  }
}

// ── Notificação via WhatsApp (Callmebot — gratuito) ───────────
async function notificarContador(payment) {
  try {
    const msg = encodeURIComponent(
      `✅ *Pagamento recebido!*\n` +
      `💰 Valor: R$ ${Number(payment.value).toFixed(2).replace(".", ",")}\n` +
      `📋 Descrição: ${payment.description}\n` +
      `🆔 ID: ${payment.id}\n` +
      `📅 ${new Date().toLocaleString("pt-BR")}`
    );
    // CallMeBot — gratuito, sem backend extra
    // Ative em: https://www.callmebot.com/blog/free-api-whatsapp-messages/
    const apikey = process.env.CALLMEBOT_APIKEY || "";
    if (apikey) {
      await fetch(
        `https://api.callmebot.com/whatsapp.php?phone=${CONTADOR_WHATS}&text=${msg}&apikey=${apikey}`
      );
    }
  } catch (_) {}

  // E-mail via Resend (gratuito até 3000/mês)
  try {
    const resendKey = process.env.RESEND_API_KEY || "";
    if (resendKey) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from:    "IRPF 2026 <onboarding@resend.dev>",
          to:      [CONTADOR_EMAIL],
          subject: `✅ Pagamento recebido — R$ ${Number(payment.value).toFixed(2).replace(".", ",")}`,
          html:    `
            <h2>Pagamento confirmado!</h2>
            <p><strong>Valor:</strong> R$ ${Number(payment.value).toFixed(2).replace(".", ",")}</p>
            <p><strong>Descrição:</strong> ${payment.description}</p>
            <p><strong>ID Asaas:</strong> ${payment.id}</p>
            <p><strong>Data:</strong> ${new Date().toLocaleString("pt-BR")}</p>
          `
        })
      });
    }
  } catch (_) {}
}
