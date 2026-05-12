# receipt-split

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Build Status](https://img.shields.io/badge/build-passing-brightgreen)](https://github.com/example/receipt-split/actions)
[![Version](https://img.shields.io/badge/version-1.0.0-blue)](https://github.com/example/receipt-split/releases)
[![Framework](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)

## Overview

This application provides a streamlined solution for splitting group expenses through receipt photo processing. The system aggregates optical character recognition (OCR) to parse individual line items from uploaded receipt images, enabling users to assign each item to specific participants. The application then calculates individual balances and generates a settlement summary that clarifies outstanding debts among all parties. Designed for scenarios such as shared household expenses, group travel, and communal dining, receipt-split eliminates manual data entry and reduces the complexity of dividing costs where participants order distinct items.

## Installation

To run the application locally, clone the repository and install the required dependencies. The development server can then be started using the standard Next.js workflow.

```bash
git clone https://github.com/example/receipt-split.git
cd receipt-split
npm install
npm run dev
```

## Configuration

The application relies on the following environment variables for operation. These values should be set in a `.env.local` file in the project root directory.

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_OCR_API_KEY` | API key for the third-party OCR service used to parse receipt images. |
| `DATABASE_URL` | Connection string for the PostgreSQL database storing user data and expense records. |
| `NEXT_PUBLIC_APP_URL` | Public-facing URL of the application instance (e.g., `http://localhost:3000` for development). |
| `SESSION_SECRET` | Secret key used for encrypting session cookies and securing user authentication. |

## Contributing

Contributions to this project are welcome. All contributors are asked to review the existing issues and open a new issue or pull request against the repository for any proposed changes. The maintainers review submissions on a rolling basis and request adherence to the project's coding standards and documentation conventions.

## License

This project is released under the MIT License. See LICENSE for details.