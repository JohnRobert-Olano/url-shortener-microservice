require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
let bodyParser = require('body-parser');
const dns = require('dns');


app.use(bodyParser.urlencoded({ extended: false }));
let urlDatabase = {}; // In-memory database to store URL mappings
let idCounter = 1; // Counter to generate unique short URLs 
// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});
app.post('/api/shorturl', function(req, res) {
  const submittedUrl = req.body.url;

  try {
    const urlObject = new URL(submittedUrl);

    if (urlObject.protocol !== 'http:' && urlObject.protocol !== 'https:') {
      return res.json({ error: 'invalid url' });
    }
    dns.lookup(urlObject.hostname, (err,address) => {
      if (err) {
        return res.json({ error: 'invalid url' });
      }
      const shortUrl = idCounter++;
      urlDatabase[shortUrl] = submittedUrl;
      res.json({ original_url: submittedUrl, short_url: shortUrl });
    });
  } catch (error) {
    res.json({ error: 'invalid url' });
  }
});

app.get('/api/shorturl/:short_url', function(req, res) {
  const shortToFind = parseInt(req.params.short_url, 10);
  const foundUrl = urlDatabase[shortToFind];
if (foundUrl) {
    res.redirect(foundUrl);
  } else {
    res.json({ error: 'No short URL found for the given input' });
  }
});

app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
