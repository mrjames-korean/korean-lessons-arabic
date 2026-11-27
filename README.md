# تعلم اللغة الكورية | Learn Korean (for Arabic speakers)

Free, simple Korean lessons in Arabic by **Mr. James (مستر جيمس)**. Built for beginners and kids.

## What is inside

Five short lessons, each followed by a short exam with instant feedback:

1. Hangul letters in order (14 consonants, 10 vowels) with Arabic pronunciation and audio
2. Vowels, including compound vowels, and a short batchim section
3. Double consonants
4. Basic words
5. Building simple sentences

Audio uses the browser's built-in text to speech (works best in Chrome with a Korean voice installed).

## Run it

```bash
npm install
npm run dev      # local development
npm run build    # static site in dist/, host it anywhere (Netlify, GitHub Pages, ...)
```

## Optional: collect exam results in a Google Form

By default results are shown only on the student's device and no data is collected. To receive named results in your own Google Form, create a `.env` file:

```
VITE_SCORE_FORM_ID=your_form_id
VITE_SCORE_FORM_NAME=entry.xxxxxxxxx
VITE_SCORE_FORM_PHONE=entry.xxxxxxxxx
VITE_SCORE_FORM_LESSON=entry.xxxxxxxxx
VITE_SCORE_FORM_SCORE=entry.xxxxxxxxx
```

## Contributing

Issues and pull requests are welcome, especially corrections to the Korean or Arabic content from native speakers.

## License

MIT
