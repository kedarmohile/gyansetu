# Integration reference inventory (optional, not installed)

GyanSetu's lightweight browser engine and private Sheet are the current implementation. Do not clone or deploy unrelated systems just to accumulate repositories. Each integration is a future adapter that must pass license, resource, privacy, maintenance, security and acceptance tests. Models and weights have separate licenses; local compute is not magically free.

| Project | Role for GyanSetu | Decision |
|---|---|---|
| [Zammad](https://github.com/zammad/zammad) | Durable ticketing, numbered cases, owner dashboard, API, human queues | Target helpdesk when private hosting is available; official WhatsApp Cloud API required. |
| [Chatwoot](https://github.com/chatwoot/chatwoot) | Omnichannel inbox, conversation assignment, reporting and official WhatsApp channel | Alternative for messaging-centric operation; Community edition excludes some advanced features. |
| [osTicket](https://github.com/osTicket/osTicket) | Conventional tickets and helpdesk agent UI | Lightweight alternative; PHP/database hosting and custom WhatsApp integration needed. |
| [Rasa](https://github.com/RasaHQ/rasa) | Natural-language routing and controlled conversation state | Optional server-side alternative to deterministic browser engine, subject to edition/version license. |
| [Ollama](https://github.com/ollama/ollama) | Run approved local model weights | Optional for unresolved-but-routine research; requires compute, no cloud API implied. |
| [Haystack](https://github.com/deepset-ai/haystack) | Structured retrieval, source checks and controlled RAG | Evaluate if catalog becomes too large for the current search. |
| [Qdrant](https://github.com/qdrant/qdrant) | Semantic retrieval of approved public documents | Only if needed; the current small catalog does not require a vector database. |
| [IndicTrans2](https://github.com/AI4Bharat/IndicTrans2) | Marathi/Hindi/Indic translation | Evaluate dialect accuracy with local speakers; never translate private conversations on an unapproved host. |
| [Whisper](https://github.com/openai/whisper) | Multilingual speech-to-text | Evaluate offline with consented synthetic Marathi, Hindi and dialect audio; no automated speech transcription is live. |
| [CTranslate2](https://github.com/OpenNMT/CTranslate2) | Efficient local transformer inference | Optional performance optimization for approved audio/translation models. |

Do not integrate unofficial WhatsApp clients, scrape user messages, share private data with public endpoints, or bypass Meta's approved integration path. Keep public knowledge and private case handling separate. Avoid unreviewed model outputs for deadlines, regulated decisions, safeguarding, health or financial commitments. At launch, do not install these projects, create infrastructure or pay for cloud services.
