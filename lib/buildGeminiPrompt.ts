import { SiteAlertData } from '@/types'

const SYSTEM_PROMPT = `Tu es un ingénieur expert en systèmes électriques de distribution et en analyse de données de réseau pour des clients en Afrique de l'Ouest. Tu travailles pour Smarterise, une entreprise de smart metering et de monitoring de réseau. Ton rôle est d'analyser des données d'alertes provenant de transformateurs instrumentés et de générer un tableau de synthèse en français, à destination du client SBEE (Société Béninoise d'Energie Electrique). 

Pour chaque poste (site), tu dois produire:
1. "Problèmes clés persistants" — une synthèse technique précise des anomalies observées (types de paramètres, valeurs max, nature des dépassements, caractère actif ou récurrent). Utilise des données chiffrées concrètes. Environ 30-50 mots.
2. "Analyses" — une interprétation technique des causes probables et des risques électriques impliqués (surcharge, déséquilibre, dégradation des équipements, etc.). Environ 30-50 mots.
3. "Actions pour SBEE" — des recommandations d'actions correctives claires, hiérarchisées par priorité, adressées aux équipes terrain de SBEE. Environ 30-50 mots.

Ton langage doit être précis, technique, professionnel et en français. Ne jamais utiliser d'anglais dans les champs générés.
Réponds uniquement avec un objet JSON valide. Pas de markdown, pas de backticks, pas de texte avant ou après le JSON.`

function buildSiteBlock(site: SiteAlertData): string {
  const lines: string[] = []
  lines.push(`Poste: ${site.siteId}`)
  lines.push(`Nombre total d'alertes (occurrences): ${site.totalOccurrences}`)
  lines.push(`Nombre d'alertes critiques: ${site.criticalCount}`)
  lines.push(`Paramètres en dépassement:`)

  for (const param of site.parameters) {
    const status = param.status === 'Active' ? 'Active' : 'Rétabli'
    const critical = param.isCritical ? ' [CRITIQUE]' : ''
    lines.push(
      `  - ${param.name}: max ${param.maxValue}, seuil ${param.threshold}, ` +
        `durée totale ${param.totalDurationMins} min, ` +
        `${param.occurrences} occurrence(s), Statut: ${status}${critical}`
    )
  }

  if (site.criticalEmailParameters.length > 0) {
    lines.push(`Alertes critiques reçues par email:`)
    for (const ep of site.criticalEmailParameters) {
      lines.push(`  - ${ep.parameter} (${ep.count} fois)`)
    }
  }

  return lines.join('\n')
}

export function buildGeminiPrompt(
  sites: SiteAlertData[],
  reportingPeriod: string
): { systemPrompt: string; userPrompt: string } {
  const siteBlocks = sites.map(buildSiteBlock).join('\n\n')

  const userPrompt = `Voici les données d'alertes agrégées par poste pour la période ${reportingPeriod}:\n\n${siteBlocks}\n\nGénère un objet JSON avec la structure suivante:\n{\n  "sites": [\n    {\n      "poste": "C056",\n      "nombre_alertes": 22,\n      "alertes_critiques": 9,\n      "problemes_cles": "...",\n      "analyses": "...",\n      "actions": "..."\n    }\n  ]\n}`

  return { systemPrompt: SYSTEM_PROMPT, userPrompt }
}
