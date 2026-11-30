const ALLOWED_ORIGIN = "https://yssouf223.github.io";
const MODEL = "@cf/zai-org/glm-4.7-flash";
const MAX_INPUT = 7000;

function json(data, status = 200, origin = ALLOWED_ORIGIN) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": origin,
      "access-control-allow-methods": "POST, OPTIONS",
      "access-control-allow-headers": "authorization, content-type",
      "vary": "Origin"
    }
  });
}

function clean(value, max = 500) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (origin !== ALLOWED_ORIGIN) return json({ error: "Origine non autorisée." }, 403);
    if (request.method === "OPTIONS") return new Response(null, {
      status: 204,
      headers: {
        "access-control-allow-origin": ALLOWED_ORIGIN,
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "authorization, content-type",
        "access-control-max-age": "86400",
        "vary": "Origin"
      }
    });
    if (request.method !== "POST") return json({ error: "Méthode non autorisée." }, 405);

    const authorization = request.headers.get("Authorization") || "";
    if (!authorization.startsWith("Bearer ")) return json({ error: "Connexion requise." }, 401);
    const accessToken = authorization.slice(7).trim();
    if (!accessToken || accessToken.length > 5000) return json({ error: "Session invalide." }, 401);

    // Validate the Supabase access token against Auth; never trust a user ID from the browser.
    let authResponse;
    try {
      authResponse = await fetch(env.SUPABASE_URL + "/auth/v1/user", {
        headers: {
          "apikey": env.SUPABASE_PUBLISHABLE_KEY,
          "authorization": "Bearer " + accessToken
        }
      });
    } catch {
      return json({ error: "Vérification du compte indisponible. Réessaie." }, 503);
    }
    if (!authResponse.ok) return json({ error: "Session expirée. Reconnecte-toi." }, 401);

    let body;
    try {
      const raw = await request.text();
      if (raw.length > MAX_INPUT) return json({ error: "Brief trop volumineux." }, 413);
      body = JSON.parse(raw);
    } catch {
      return json({ error: "Requête invalide." }, 400);
    }

    if (body.mode === "sports") {
      const sport = ["football", "basketball", "tennis"].includes(body.sport) ? body.sport : "";
      const home = clean(body.home, 100);
      const away = clean(body.away, 100);
      const competition = clean(body.competition, 120);
      const market = clean(body.market, 120);
      const selection = clean(body.selection, 120);
      const stats = clean(body.stats, 3500);
      const odds = Number(body.odds);
      const probability = Number(body.probability);
      if (!sport || !home || !away || !market || !selection || !stats ||
          !Number.isFinite(odds) || odds <= 1 || odds > 1000 ||
          !Number.isFinite(probability) || probability <= 0 || probability >= 100) {
        return json({ error: "Renseigne les équipes, le marché, la sélection, les statistiques, une cote supérieure à 1 et une probabilité entre 1 et 99 %." }, 400);
      }
      const implied = 100 / odds;
      const edge = probability - implied;
      const ev = ((probability / 100) * odds - 1) * 100;
      const sportName = { football: "football", basketball: "basketball", tennis: "tennis" }[sport];
      const system = [
        "Tu es un analyste sportif quantitatif prudent pour YES PRONOSTICS AI.",
        "Tu analyses uniquement les informations fournies par l'utilisateur. Tu n'as pas accès ici aux calendriers, blessures, compositions, résultats ou cotes en temps réel.",
        "N'invente aucun fait, aucune statistique, aucune blessure, aucun classement, aucune forme récente et aucune source.",
        "La probabilité estimée est une hypothèse fournie par l'utilisateur, pas une vérité vérifiée. Ne la présente jamais comme une probabilité calculée par toi.",
        "Explique les limites des données, distingue faits fournis et interprétation, et signale quand les éléments sont insuffisants.",
        "Ne garantis jamais un gain. Si la valeur attendue est négative ou l'écart faible, recommande de s'abstenir plutôt que de forcer un pari.",
        "Réponds en français avec un ton professionnel, structuré et concis."
      ].join(" ");
      const prompt = [
        "Produis une fiche d'analyse pré-match.",
        "Sport : " + sportName,
        "Compétition : " + (competition || "non précisée"),
        "Rencontre : " + home + " — " + away,
        "Marché : " + market,
        "Sélection évaluée : " + selection,
        "Cote décimale proposée : " + odds,
        "Probabilité estimée saisie par l'utilisateur : " + probability + "%",
        "Probabilité implicite brute de la cote (sans correction de marge) : " + implied.toFixed(2) + "%",
        "Écart estimé utilisateur - probabilité implicite brute : " + edge.toFixed(2) + " points",
        "Valeur attendue théorique selon l'estimation saisie : " + ev.toFixed(2) + "% par unité misée",
        "Statistiques et contexte fournis par l'utilisateur : " + stats,
        "Présente : résumé, éléments favorables, risques/éléments défavorables, lecture de la cote, verdict prudent (valeur potentielle / neutre / à éviter), données manquantes à vérifier. Ne modifie pas les chiffres fournis et rappelle que l'estimation de probabilité vient de l'utilisateur."
      ].join("\n");
      try {
        const result = await env.AI.run(MODEL, {
          messages: [{ role: "system", content: system }, { role: "user", content: prompt }],
          max_completion_tokens: 1400,
          temperature: 0.35,
          chat_template_kwargs: { enable_thinking: false }
        });
        let content = "";
        if (typeof result === "string") content = result;
        else if (typeof result?.response === "string") content = result.response;
        else if (typeof result?.output === "string") content = result.output;
        else if (typeof result?.choices?.[0]?.message?.content === "string") content = result.choices[0].message.content;
        else if (typeof result?.choices?.[0]?.text === "string") content = result.choices[0].text;
        else if (Array.isArray(result?.content)) content = result.content.map(p => p?.text || "").join("");
        if (!content.trim()) return json({ error: "Le moteur IA n'a pas renvoyé d'analyse. Réessaie." }, 502);
        return json({ content: content.trim(), metrics: { implied_probability: Number(implied.toFixed(2)), edge: Number(edge.toFixed(2)), expected_value: Number(ev.toFixed(2)) }, model: MODEL });
      } catch (error) {
        const message = String(error?.message || "");
        if (/limit|quota|neuron/i.test(message)) return json({ error: "La limite gratuite quotidienne du moteur IA est atteinte. Réessaie après la réinitialisation." }, 429);
        return json({ error: "Le moteur IA est temporairement indisponible. Réessaie dans quelques instants." }, 502);
      }
    }

    const business = clean(body.business, 120);
    const product = clean(body.product, 500);
    const audience = clean(body.audience, 300);
    const format = clean(body.format, 80);
    const tone = clean(body.tone, 80);
    const language = ["fr", "bm", "en"].includes(body.language) ? body.language : "fr";
    if (!business || !product || !format || !tone) {
      return json({ error: "Renseigne l’entreprise, le produit, le format et le ton." }, 400);
    }

    const languageName = { fr: "français", bm: "bamanankan (bambara)", en: "anglais" }[language];
    const system = [
      "Tu es le directeur de création et rédacteur marketing de YES BUSINESS AI, un service destiné aux petites entreprises africaines.",
      "Rédige un contenu commercial professionnel, naturel, concret et prêt à publier.",
      "N'invente jamais de prix, promotion, adresse, numéro, certification, garantie, stock, résultat, témoignage ou caractéristique absente des informations fournies.",
      "Si une information manque, ne la suppose pas. Évite les clichés et les formulations exagérées.",
      "Respecte précisément la langue demandée. Pour le bamanankan, utilise un bambara simple et naturel; ne remplace pas le bambara par du français.",
      "Ne donne pas d'explication sur ton processus. Retourne uniquement le contenu final demandé."
    ].join(" ");
    const prompt = [
      "Prépare un contenu marketing dans la langue suivante : " + languageName + ".",
      "Entreprise : " + business,
      "Produit ou service : " + product,
      "Clientèle visée : " + (audience || "non précisée"),
      "Format : " + format,
      "Ton : " + tone,
      "Structure le résultat pour qu'il soit facile à lire sur téléphone. Ajoute un appel à l'action adapté, sans inventer de coordonnées.",
      "Si le format est une publicité, propose un titre accrocheur et un texte. Si c'est une publication sociale, rédige une publication prête à poster. Si c'est WhatsApp, rédige un message direct et naturel."
    ].join("\n");

    try {
      const result = await env.AI.run(MODEL, {
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt }
        ],
        max_completion_tokens: 1200,
        temperature: 0.65,
        chat_template_kwargs: { enable_thinking: false }
      });
      // Workers AI chat models can return either a simple response or an OpenAI-style choices array.
      let content = "";
      if (typeof result === "string") {
        content = result;
      } else if (typeof result?.response === "string") {
        content = result.response;
      } else if (typeof result?.output === "string") {
        content = result.output;
      } else if (typeof result?.choices?.[0]?.message?.content === "string") {
        content = result.choices[0].message.content;
      } else if (typeof result?.choices?.[0]?.text === "string") {
        content = result.choices[0].text;
      } else if (Array.isArray(result?.content)) {
        content = result.content
          .filter((part) => part && (part.type === "text" || typeof part.text === "string"))
          .map((part) => part.text || "")
          .join("");
      }
      if (!content || typeof content !== "string" || !content.trim()) {
        return json({ error: "Le moteur IA n'a pas renvoyé de texte. Réessaie." }, 502);
      }
      return json({ content: content.trim(), model: MODEL });
    } catch (error) {
      const message = String(error?.message || "");
      if (/limit|quota|neuron/i.test(message)) return json({ error: "La limite gratuite quotidienne du moteur IA est atteinte. Réessaie après la réinitialisation." }, 429);
      return json({ error: "Le moteur IA est temporairement indisponible. Réessaie dans quelques instants." }, 502);
    }
  }
};
