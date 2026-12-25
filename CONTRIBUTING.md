# Contributing

Thanks for your interest in helping! Bug fixes, new features, documentation and ideas are all welcome. Please follow our [Code of Conduct](CODE_OF_CONDUCT.md).

## Reporting a bug or suggesting a feature

[Open an issue](https://github.com/Phal-Sovandy/Ecommerce-Website/issues/new/choose) and choose a template. For security problems, follow the [security policy](SECURITY.md) instead.

For a large change, open an issue first so we can agree on the idea before you spend time on it.

## Making a change

1. Fork the repository and clone your fork.
2. Set up the project with the [Getting Started guide](README.md#5-getting-started). Docker is the quickest way.
3. Create a branch from the latest `main`:

   ```bash
   git checkout -b fix/short-description
   ```

4. Make your change and try it in the app.
5. Check that the backend tests pass and the frontend builds:

   ```bash
   cd backEnd && npm install && npm test
   cd ../frontEnd && npm install && npm run build
   ```

6. Commit, push your branch and open a pull request into `main`.

## Guidelines

- Keep each pull request to one topic. Small ones are easier to review.
- Follow the style of the code around your change, and avoid reformatting unrelated code.
- Write clear commit messages, such as `Fix total price in cart`.
- Match file name capitalization exactly in imports. A mismatch can work on macOS and Windows but fail on Linux.
- Never commit `.env` files, passwords or anyone's personal information. Use made-up data in examples.
- When you add an environment variable, add it to the `.env.sample` file too.

By contributing, you agree that your work is shared under the project's [MIT License](LICENSE).
