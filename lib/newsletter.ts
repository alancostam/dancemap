/**
 * Integração da newsletter com o Brevo (configurada por variáveis de ambiente
 * na Vercel; nunca no código):
 * - BREVO_API_KEY: chave da API (servidor).
 * - BREVO_LIST_ID: ID numérico da lista.
 * - BREVO_DOI_TEMPLATE_ID (opcional): modelo de dupla confirmação. Sem ele, o
 *   contato entra direto na lista.
 */
export function newsletterEnabled(): boolean {
  return Boolean(process.env.BREVO_API_KEY && process.env.BREVO_LIST_ID);
}

export async function subscribeToBrevo(input: { email: string; uf: string; redirectUrl: string }) {
  const key = process.env.BREVO_API_KEY!;
  const listId = Number(process.env.BREVO_LIST_ID);
  const doiTemplate = process.env.BREVO_DOI_TEMPLATE_ID ? Number(process.env.BREVO_DOI_TEMPLATE_ID) : null;
  const headers = { "api-key": key, "content-type": "application/json", accept: "application/json" };
  const attributes = { ESTADO: input.uf };

  const res = doiTemplate
    ? await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation", {
        method: "POST",
        headers,
        body: JSON.stringify({
          email: input.email,
          attributes,
          includeListIds: [listId],
          templateId: doiTemplate,
          redirectionUrl: input.redirectUrl,
        }),
      })
    : await fetch("https://api.brevo.com/v3/contacts", {
        method: "POST",
        headers,
        body: JSON.stringify({ email: input.email, attributes, listIds: [listId], updateEnabled: true }),
      });
  // 201/204: criado; 400 "duplicate_parameter": já inscrito (tratamos como sucesso).
  if (res.ok) return true;
  const body = await res.text();
  return res.status === 400 && body.includes("duplicate");
}
