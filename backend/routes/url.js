const express = require('express');
const router = express.Router();
const shortid = require('shortid');
const validUrl = require('valid-url');

const Url = require('../models/Url');

const baseUrl = 'http://localhost:5000';

router.post('/shorten', async (req, res) => {
  const { longUrl } = req.body;

  if (!validUrl.isUri(longUrl)) {
    return res.status(400).json('Invalid longUrl');
  }

  const urlCode = shortid.generate();
  const shortUrl = `${baseUrl}/${urlCode}`;

  try {
    let url = await Url.findOne({ longUrl });
    if (url) return res.json(url);

    url = new Url({ longUrl, shortUrl, urlCode });
    await url.save();

    res.json(url);
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

router.get('/:code', async (req, res) => {
  try {
    const url = await Url.findOne({ urlCode: req.params.code });

    if (url) {
      return res.redirect(url.longUrl);
    } else {
      return res.status(404).json('No URL found');
    }
  } catch (err) {
    console.error(err);
    res.status(500).send('Server error');
  }
});

module.exports = router;