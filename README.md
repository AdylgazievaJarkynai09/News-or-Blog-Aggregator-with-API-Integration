
# News or Blog Aggregator with API Integration

A responsive news aggregator web application that allows users to browse and search for news articles from different categories using the GNews API.

## Overview

This project provides a simple and convenient way to explore news from various topics in one place. Users can browse the latest headlines, select news categories, and search for articles using keywords.

The application is built with HTML, CSS, JavaScript, and Bootstrap.

## Features

- Browse the latest news headlines.
- Explore news by category:
  - General
  - Business
  - Sports
  - Technology
  - Entertainment
- Search for news articles by keywords.
- Filter search results by language.
- Sort search results by publication date or relevance.
- Display news articles with images, titles, descriptions, sources, and publication dates.
- Open the original article using the "Read more" button.
- Responsive layout for desktop, tablet, and mobile devices.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Bootstrap 5
- GNews API

## Project Structure

```text
News-or-Blog-Aggregator-with-API-Integration/
├── index.html
├── style.css
├── script.js
└── README.md
```

## Getting Started

### Prerequisites

To run this project, you need:

- A modern web browser.
- A code editor, such as Visual Studio Code.
- An API key from GNews.

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/AdylgazievaJarkynai09/News-or-Blog-Aggregator-with-API-Integration.git
   ```

2. Open the project folder:

   ```bash
   cd News-or-Blog-Aggregator-with-API-Integration
   ```

3. Open `script.js` and configure your GNews API key.

4. Open `index.html` in your browser or run the project using a local development server.

## API Configuration

This project uses the GNews API to retrieve news articles.

To configure the API:

1. Visit [GNews](https://gnews.io/).
2. Create an account and obtain an API key.
3. Open `script.js`.
4. Replace the existing API key with your own key.

The application uses the following API endpoints:

- `top-headlines` — retrieves the latest headlines by category.
- `search` — searches for news articles using keywords.

The default news settings are configured for Nigeria and English-language articles.

## Usage

1. Open the application in your browser.
2. Browse the latest headlines on the home page.
3. Select a category from the navigation menu to explore related news.
4. Enter a keyword in the search field to find specific articles.
5. Choose a language and sorting option to refine search results.
6. Click "Read more" to open the original article.

## Responsive Design

The application uses Bootstrap 5 and custom CSS to provide a responsive user interface.

The layout adapts to different screen sizes, making the application accessible on desktop computers, tablets, and mobile devices.

## Future Improvements

- Add pagination or infinite scrolling.
- Improve API error handling and loading states.
- Add additional news categories and language options.
- Implement a more advanced search interface.
- Add the ability to save favorite articles.
- Improve accessibility and performance.

## License

This project is intended for educational and personal use.

## Author

**Jarkynai Adylgazieva**

GitHub: [AdylgazievaJarkynai09](https://github.com/AdylgazievaJarkynai09)
