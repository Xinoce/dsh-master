# dsh-deepseek-web-adapter

> **English documentation** : [README.en.md](README.en.md)

> ⚠️ **Aperçu développeur (bêta)** : ce plugin est développé indépendamment et n’a pas été validé à grande échelle.
> Vérifié par le projet d’origine : connexion, questions simples, bascule du mode expert, appel d’outil unique et démarrage/arrêt automatique de la passerelle.
> Pas suffisamment vérifié : boucles d’appels d’outils sur plusieurs tours, migration de longues conversations, agents secondaires concurrents, mode sans interface, vision et reprise après déconnexion.
> Consultez les limitations avant utilisation et signalez les problèmes dans les Issues du dépôt.

Ce plugin permet d’utiliser **DeepSeek Web** (`chat.deepseek.com`) comme fournisseur de modèle dans DSH, sans clé API. Il démarre une passerelle locale qui pilote un navigateur Chrome/Edge persistant et expose une API compatible OpenAI.

Fonctionnalités annoncées : conversations continues, appels d’outils, calibration du modèle et requêtes concurrentes via des pages séparées.

- Aucune clé API n’est nécessaire ; une connexion à votre propre compte DeepSeek reste nécessaire.
- La passerelle démarre automatiquement au chargement du plugin et s’arrête à son déchargement.

## Limitations connues

| Limitation | Détail |
|---|---|
| Bêta | Le comportement peut être instable ; les scénarios avancés ne sont pas tous validés. |
| Pas d’interface de contrôle intégrée | Le paquet fournit la partie hôte qui démarre la passerelle, mais pas de carte UI pour la connexion, la calibration ou le mode sans interface. |
| Navigateur requis | Chrome ou Edge doit être installé localement. |
| Dépendance à l’interface DeepSeek | Une évolution du site peut casser les sélecteurs de connexion, d’envoi ou d’extraction. |
| Appels d’outils simulés | DeepSeek Web ne fournit pas de function calling natif. Le plugin demande au modèle de produire un bloc `tool_call`, puis le convertit en `tool_calls` pour DSH. Un format de sortie inattendu peut toujours faire échouer l’appel. |

## Installation

```bash
dsh plugin --profile web add dsh-deepseek-web-adapter
```

La passerelle démarre automatiquement. Son port par défaut est `5688`.

## Configuration du fournisseur DSH

Ajoutez le fournisseur suivant dans `~/.dsh/settings.yaml`, au sein de `llm-pi-ai.providers` :

```yaml
dsweb:
  {
    displayName: DeepSeek Web (sans API),
    apiKeyEnv: MOCK_LLM_KEY,
    api: openai-completions,
    baseURL: http://127.0.0.1:5688/v1/,
    models:
      [
        { id: deepseek-chat, name: DeepSeek rapide },
        { id: deepseek-reasoner, name: DeepSeek expert },
        { id: deepseek-vision, name: DeepSeek vision }
      ]
  }
```

Ajoutez également `MOCK_LLM_KEY: sk-mock-any-value` dans `~/.dsh/.credentials.yaml`. Cette valeur factice n’est pas vérifiée par la passerelle.

## Connexion

Ouvrez `http://127.0.0.1:5688/login` dans votre navigateur et connectez-vous à `chat.deepseek.com`.

## Utilisation

Sélectionnez le fournisseur DeepSeek Web dans le sélecteur de modèles DSH.

### Fonctionnement des appels d’outils

DeepSeek Web ne prenant pas en charge nativement les appels de fonctions, le plugin utilise un protocole textuel :

1. DSH transmet au modèle la liste des outils disponibles pour la requête.
2. Le plugin explique en français le rôle de DSH, les capacités réellement exposées, les règles de décision et le format attendu.
3. Si un outil est réellement nécessaire, DeepSeek doit répondre par un bloc `tool_call` contenant un JSON valide avec `name` et `args`.
4. La passerelle analyse ce bloc et le convertit en appel `tool_calls` standard pour DSH.
5. DSH exécute l’outil et renvoie son résultat au modèle.

Les consignes précisent que les outils sont secondaires : le modèle doit répondre directement lorsqu’il le peut, privilégier la lecture pour une inspection, respecter les autorisations et ne jamais prétendre qu’une action a réussi sans résultat confirmé.

**Important :** le texte d’instruction améliore le comportement attendu, mais ne constitue pas une barrière de sécurité technique. Les permissions et contrôles doivent être appliqués par DSH et par l’environnement d’exécution.

## Contrôle et diagnostic

```bash
curl http://127.0.0.1:5688/v1/models
```

Pour redémarrer la passerelle, désactivez puis réactivez le plugin dans DSH.

## Structure

```text
lib/index.js                  # partie hôte : cycle de vie de la passerelle
resources/dsweb-gateway.js    # API compatible OpenAI et pont d’appels d’outils
resources/driver.js           # moteur navigateur et agent local
resources/runtime/driver.js   # copie du moteur utilisée à l’exécution
resources/runtime/            # données de calibration et profil navigateur
cordis.patch.yml              # configuration du bundle
tests/                        # tests du parseur d’appels d’outils
```

## Développement et tests

Prérequis indiqués par le projet : Node.js 18 ou ultérieur et Chrome/Edge. Le projet annonce ne pas avoir de dépendance npm tierce.

Depuis la racine du dépôt :

```bash
node --check resources/dsweb-gateway.js
node --check resources/driver.js
node --check resources/runtime/driver.js
node tests/test-parser-all.js
```

Le test du parseur couvre les formats de réponse `tool_call` et les cas limites. Il ne valide pas à lui seul l’intégration réelle avec DSH ou le site DeepSeek.

## Licence

MIT. Consultez le fichier `LICENSE` pour les conditions complètes.
