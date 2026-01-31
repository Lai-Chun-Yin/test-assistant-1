const axios = require('axios');
require('dotenv').config();

// Get API credentials from environment variables
const API_KEY = process.env.GOOGLE_API_KEY;
const SEARCH_ENGINE_ID = process.env.GOOGLE_SEARCH_ENGINE_ID;

// Configuration
const SEARCH_QUERY = 'Interior Design Company';
const LOCATION = 'Hong Kong';
const RESULTS_PER_PAGE = 10; // Google Custom Search API returns max 10 per request
const TOTAL_RESULTS = 30;

async function googleSearch() {
  try {
    if (!API_KEY || !SEARCH_ENGINE_ID) {
      throw new Error('Missing GOOGLE_API_KEY or GOOGLE_SEARCH_ENGINE_ID in .env file');
    }

    const allResults = [];
    const numPages = Math.ceil(TOTAL_RESULTS / RESULTS_PER_PAGE);

    console.log(`🔍 Searching for: "${SEARCH_QUERY}" in ${LOCATION}`);
    console.log(`📄 Fetching ${TOTAL_RESULTS} results...\n`);

    // Fetch results from multiple pages
    for (let page = 0; page < numPages; page++) {
      const startIndex = page * RESULTS_PER_PAGE + 1;

      const response = await axios.get('https://www.googleapis.com/customsearch/v1', {
        params: {
          q: `${SEARCH_QUERY} ${LOCATION}`,
          key: API_KEY,
          cx: SEARCH_ENGINE_ID,
          start: startIndex,
          num: RESULTS_PER_PAGE
        }
      });

      const items = response.data.items || [];

      items.forEach((item, index) => {
        allResults.push({
          rank: allResults.length + 1,
          title: item.title,
          url: item.link,
          snippet: item.snippet
        });
      });

      console.log(`✓ Fetched results ${startIndex} to ${startIndex + items.length - 1}`);

      // Stop if we have enough results
      if (allResults.length >= TOTAL_RESULTS) {
        break;
      }
    }

    // Log results
    console.log(`\n${'='.repeat(80)}`);
    console.log(`📊 TOP ${allResults.length} RESULTS FOR "${SEARCH_QUERY}" - ${LOCATION}`);
    console.log(`${'='.repeat(80)}\n`);

    allResults.slice(0, TOTAL_RESULTS).forEach((result) => {
      console.log(`${result.rank}. ${result.title}`);
      console.log(`   🔗 ${result.url}`);
      console.log(`   📝 ${result.snippet}\n`);
    });

    // Summary
    console.log(`${'='.repeat(80)}`);
    console.log(`✅ Total results logged: ${allResults.length}`);
    console.log(`${'='.repeat(80)}`);

    return allResults;

  } catch (error) {
    console.error('❌ Error fetching search results:');
    if (error.response?.status === 403) {
      console.error('   - Invalid API Key or Search Engine ID');
    } else if (error.response?.status === 400) {
      console.error('   - Bad request. Check your query parameters.');
    } else if (error.message.includes('Missing')) {
      console.error(`   - ${error.message}`);
    } else {
      console.error(`   - ${error.message}`);
    }
    process.exit(1);
  }
}

// Run the search
googleSearch();
