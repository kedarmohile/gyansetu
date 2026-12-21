# GyanSetu UX direction — modern guidance experience

## Product principle

Design around the person's goal, not the internal catalogue or document structure. The default community experience must remain approachable without an account, while the optional authenticated journey remains a separate, advanced layer.

## What changes in this iteration

- Replace the nested tree + parallel preview pane with one focused, responsive discovery surface.
- Start with a question/search field and nine clear life-domain choices.
- Selecting a domain reveals a flat set of relevant pathways; selecting a pathway opens one guided page.
- Put the immediate action first, followed by three practical steps.
- Keep official references in one collapsed disclosure rather than exposing internal labels such as “Action plan”, “Official documents”, “Source preview” as separate navigation branches.
- Keep specialised tools available only where relevant.
- Preserve Marathi, Hindi and English.
- Add progressive browser-native voice input where SpeechRecognition is supported and spoken read-out where SpeechSynthesis is available. This is speech recognition and text-to-speech, not an AI voice conversation. Browser/device support and speech processing vary; typing and WhatsApp voice notes remain fallbacks.
- Preserve local-only text search and keep applicant data out of public GitHub.

## Market and research signals

1. Duolingo's published learning-method paper describes learning by doing, personalisation, focusing on what matters, and adapting difficulty to the learner. GyanSetu applies the relevant interaction principle by surfacing one next action rather than asking a learner to navigate internal content categories: https://duolingo-papers.s3.amazonaws.com/reports/duolingo-method-whitepaper.pdf
2. A 2025 peer-reviewed study of adaptive learning interfaces across Khan Academy, Coursera and Codecademy found that the perceived value of adaptive features depended on discoverability and their integration into the core learning loop; it also cautions that core interaction quality can matter more than adding AI labels: https://www.frontiersin.org/journals/computer-science/articles/10.3389/fcomp.2025.1672081/full
3. A recent Khan Academy learner-dashboard case study emphasises clearer next steps, reduced cognitive load, personalised direction and cross-device continuity. This is a design case study rather than an official Khan Academy product specification: https://qasimbrown.design/projects/ai-powered-learner-dashboard

## Deliberate non-goals

- Do not imitate Duolingo's mascot-heavy gamification for a community guidance service.
- Do not make students create accounts to ask a question.
- Do not expose raw PDFs, checklists and external links as the primary navigation.
- Do not claim live AI chat, full voice conversation, dialect accuracy, or automated coordinator notifications until implemented and tested.
- Do not turn the public experience into a personal-progress dashboard. That remains an optional later product.

## Validation before merge

- Test at 360px, 390px, 768px and desktop widths.
- Test a student journey: Education & streams → Science (PCM/PCB) → read next steps → expand official links → return to pathways.
- Test search for “pilot”, “scholarship”, “soil testing” and an unknown query in each language.
- Test browser speech input and speech output where supported; verify graceful fallback where unavailable.
- Confirm one and only one guidance panel exists in the DOM.
- Run the repository's existing Node test workflow and review the rendered page on a real Android phone.
- Conduct short task-based tests with at least one student, teacher and parent from the target community; do not treat developer review as user validation.

