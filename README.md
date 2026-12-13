<img width="216" height="68" alt="image" src="https://github.com/user-attachments/assets/56498080-af10-4f79-920a-577abe40b62d" />
<img width="730" height="502" alt="image" src="https://github.com/user-attachments/assets/0a65cdcd-8db3-4eb1-9a20-d83be7a74769" />
<img width="1280" height="667" alt="image" src="https://github.com/user-attachments/assets/ca952820-97d4-4f8c-bd33-484396b6b980" />

# Sentra — Customer Reviews Sentiment Analyzer

A premium, animated customer-feedback dashboard powered by a local Hugging Face Transformers model. The frontend is a responsive Flask-served web app; the model runs on your machine. No OpenAI key, Hugging Face API key, or hosted inference service is required.

## Features

- Single-review sentiment analysis (positive, negative, neutral)
- CSV batch analysis (up to 500 rows, max 8 MB)
- Sentiment KPIs, distribution chart, review table, search, and filters
- Confidence score for each model prediction
- Local browser persistence for analyzed reviews
- Responsive dark interface with subtle motion and reduced-motion support
- Demo sample data to preview the interface before running the model

## Requirements

- Windows 10/11, macOS, or Linux
- Python 3.10 or newer recommended
- Internet connection for the first model download (the model is cached locally afterward)
- Enough disk space for PyTorch and the model weights

## Setup on Windows (PowerShell)

```powershell
cd "C:\Users\Dell 5580\Desktop\customer-reviews-analyzer"
python -m venv env
.\env\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
python app.py
```

Open **http://127.0.0.1:5000** in your browser.

If PowerShell blocks activation, use Command Prompt instead:

```cmd
env\Scripts\activate.bat
```

## Run your existing project folder

If you already have a virtual environment, activate it and install the new requirements:

```powershell
.\env\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Run `python app.py` rather than `python main.py` for the web dashboard. Your previous terminal-based `main.py` can remain in the project, but this web application starts from `app.py`.

## CSV format

Your CSV must have a header named `review`, `text`, `comment`, `content`, or `feedback`.

```csv
review
"The product quality is fantastic and delivery was quick."
"I waited two weeks and the package arrived damaged."
"It works as expected. Nothing particularly special."
```

A ready-to-use example is included as `sample_reviews.csv`.

## Model details and limitations

Default model: `typeform/distilbert-base-uncased-mnli`.

This is a zero-shot classification model. It selects the best-fitting label from positive, negative, and neutral customer-review labels. Its confidence score is a model score, not a calibrated probability or guarantee of correctness. Very short comments, sarcasm, slang, mixed opinions, and domain-specific language can be difficult to classify reliably. The app rejects blank and extremely short reviews, but this is only basic input validation, not a way to guarantee sentiment accuracy.

You can change the model by setting `SENTIMENT_MODEL` in `.env` to another compatible Hugging Face zero-shot classification model.

## Privacy

The Flask server runs on your computer and sends inference requests to the locally loaded model. The review text is not sent to OpenAI. The first model download requires internet access. The browser stores analyzed review results in its local storage on this device.

## Project structure

```text
customer-reviews-analyzer/
├── app.py
├── main.py                  # optional previous terminal version, if you add it
├── requirements.txt
├── .env.example
├── .gitignore
├── sample_reviews.csv
├── templates/
│   └── index.html
└── static/
    ├── app.js
    ├── styles.css
    └── sample_reviews.csv
```

## Troubleshooting

- **`ModuleNotFoundError: No module named 'flask'`**: activate `env`, then run `pip install -r requirements.txt`.
- **First analysis is slow**: the model loads on the first request and may download weights. Later requests reuse the loaded model.
- **Hugging Face symlink warning on Windows**: this is a cache efficiency warning, not a fatal error. The model can still download and run.
- **Browser says it cannot connect**: keep the terminal running and open `http://127.0.0.1:5000`.
