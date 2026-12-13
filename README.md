# HW04 – Automation Testing (EShop SUT)

- **Student ID:** `23120044`
- **SUT:** [EShop](https://github.com/ttbhanh/eshop-sut)
- **Selected Features:**
  - **FR-5 (Pool A):** Product listing and search
  - **FR-11 (Pool B):** Order history view (user)
  - **FR-13 (Pool C):** Dashboard (Web Admin)
- **Demo Video (Task 2):** `<Unlisted YouTube Link>`
- **Agent Skill Demo Video:** `<Unlisted YouTube Link>`

---

## Test Summary Report

| Metric | Value |
| :--- | :--- |
| Number of Features | 3 (FR-5, FR-11, FR-13) |
| Test Cases Automated | 36 (12 per feature) |
| Test Cases Executed | 108 (36 × 3 browsers) |
| Test Cases Passed | 84 (28 × 3 browsers) |
| Test Cases Failed | 24 (8 × 3 browsers — all due to 6 genuine SUT defects) |
| Number of Browser Runs | 9 (3 features × 3 browsers: Chromium, Firefox, WebKit) |
| Number of Bugs Found | 6 |

---

## Self-Assessment Table

| No. | Criteria | Max Grade | Self-Assessed Grade |
| :--- | :--- | :---: | :---: |
| 1 | Task 1 - Feature A (FR-5) | 25 | 24 |
| 1 | Task 1 - Feature B (FR-11) | 25 | 22 |
| 1 | Task 1 - Feature C (FR-13) | 25 | 23 |
| 2 | Task 2 — Demo video | 15 | 0 *(chưa quay video)* |
| 3 | Agent Skills | 10 | 0 *(chưa hoàn thiện skill & video)* |
| | **Total** | **100** | **69** *(cập nhật lại sau khi hoàn thành Task 2 & Agent Skill)* |

---

## Repository Structure

```text
Submission/
├── tests/                  # Automation test scripts (.spec.ts / .spec.js)
├── test-data/              # External data-driven files (.csv / .json)
├── reports/                # Multi-browser HTML reports (Allure / Playwright)
├── docs/                   # Main Report, AI Audit Report, AI Critique, Bug Report, git-log.txt
├── agent-skill/            # Reusable Agent Skill for automation workflow
├── CHECKLIST_AND_PLAN.md   # Submission checklist & execution plan
└── README.md               # Self-assessment & test summary
```
