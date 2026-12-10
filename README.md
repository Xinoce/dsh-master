# dsh-master

**Version : 1.0.2**

Adaptateur DSH en français pour utiliser DeepSeek Web comme fournisseur via une passerelle locale compatible OpenAI.

## Installation

```powershell
dsh plugin --profile web add github:Xinoce/dsh-master
```

## Configuration

Dans `~/.dsh/settings.yaml`, sous `llm-pi-ai.providers` :

```yaml
dsweb:
  {
    displayName: DeepSeek Web (sans clé API),
    apiKeyEnv: MOCK_LLM_KEY,
    api: openai-completions,
    baseURL: http://127.0.0.1:5688/v1/,
    models: [
      { id: deepseek-chat, name: DeepSeek rapide },
      { id: deepseek-reasoner, name: DeepSeek expert },
      { id: deepseek-vision, name: DeepSeek vision }
    ]
  }
```

Dans `~/.dsh/.credentials.yaml`, ajoutez `MOCK_LLM_KEY: sk-mock-any-value`.

## Connexion

Ouvrez `http://127.0.0.1:5688/login` et connectez-vous à votre compte DeepSeek.

## Tests

Avec Node.js 18 ou ultérieur :

```powershell
node --check resources/dsweb-gateway.js
node --check resources/driver.js
node --check resources/runtime/driver.js
node tests/test-parser-all.js
```

## Limites et sécurité

La passerelle locale ne doit pas être exposée sur un réseau public. Les instructions de prompt ne remplacent pas des contrôles techniques de permission. Les appels d'outils reposent sur l'analyse d'un format textuel et peuvent échouer. Cette version ne fournit pas de fournisseur Qwen automatisé.

## Licence

Licence MIT héritée du projet d'origine. Conservez les mentions de copyright.
