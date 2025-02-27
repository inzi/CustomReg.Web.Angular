#Steps to set up End-toEnd Tests

1. Install dependencies:

```
yarn install
```

1. Install Playwright browser dependencies:

```
npx playwright install
```

1. Create the master event for subsequent tests:

```
npx playwright test --grep "@create-master"
```

This will create a new event called Test Master that will be used as the core event setup by all regression tests suites.

To run test suites for normal regression testing without taxes and service fees run the following:

```
npx playwright test --grep "@regression"
```

To run test suites for regressiont esting with taxes and service fees run the following:

```
npx playwright test --grep "@service-fees"
```

#Test File Naming Conventions

Playwright executes test files in alphabetical order based on the test file name. As such we have followed a standard with naming files.

1. All files start with the name of their function. Event setup scenarios starts with "event-setting-", registration scenarios start with "registration-" and so forth.
1. To order scenarios in a particular functional area a number is then includded in the name.
1. Tests that are shared across scenarios have "-shared" appended to the name.
1. Tests that are for a specific branch of regression testing will have an additional qualifier appended to the name. Such as; "-regression" for generic regression scenarios or "-service-fees" for service fee and tax related scenarios.
1. All tests must end in ".spec.ts" so Playwright will pick them up when the test runner is executed.
