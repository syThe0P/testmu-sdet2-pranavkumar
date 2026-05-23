# AI Usage Log

Per the assignment guidelines, every AI tool used is documented here with the task it assisted with and what it produced. The framework architecture, design decisions, implementation logic, and overall approach were designed and developed by me.

---

## Tools Used

### Claude (Anthropic)

| Task | How AI assisted | What I implemented / customized |
|------|------------------|---------------------------------|
| Folder scaffold | Used for reference on standard Playwright + TypeScript project structuring | Designed and finalized the actual project structure, renamed folders, separated config handling, and organized utilities based on project needs |
| BasePage pattern | Used for syntax ideas and reusable Playwright patterns | Implemented and enhanced custom methods like `retryAction<T>`, `clickAndWait`, `assertUrl`, and simplified abstraction layers to fit the framework architecture |
| AJV integration | Referred for AJV + `ajv-formats` setup examples | Built reusable `validateSchema()` utility integrated with Playwright assertions and custom error handling |
| GitHub Actions setup | Used for CI/CD syntax reference and workflow examples | Designed complete CI flow with separate jobs for linting, API tests, UI tests, reporting, failure handling, and manual workflow triggers |
| Schema definitions | Used for initial JSON schema syntax/reference | Refined schemas with stricter validations such as `additionalProperties: false`, email/URI format validation, and project-specific requirements |

---

## What Was Independently Designed and Developed

- Complete framework architecture and folder organization
- Separation of `api` and `ui` Playwright projects
- Page Object Model structure and implementation approach
- API client wrapper design and response timing handling
- Test strategy and edge-case coverage
- Data-driven testing structure
- Custom utility methods and reusable helpers
- Assertions, validations, retry handling, and wait strategies
- CI/CD workflow design and execution flow
- Overall framework implementation and integration

---

## Note on AI Usage

AI tools were used only as a support resource for syntax references, documentation help, boilerplate suggestions, and quick research during development — similar to using Stack Overflow or official documentation.

All core implementation, framework setup, architecture decisions, logic design, customization, debugging, and final code integration were done and verified by me. The framework represents my own understanding, engineering decisions, and hands-on development work.