<img width="216" height="68" alt="image" src="https://github.com/user-attachments/assets/56498080-af10-4f79-920a-577abe40b62d" />
<img width="730" height="502" alt="image" src="https://github.com/user-attachments/assets/0a65cdcd-8db3-4eb1-9a20-d83be7a74769" />
<img width="1280" height="667" alt="image" src="https://github.com/user-attachments/assets/ca952820-97d4-4f8c-bd33-484396b6b980" />

# Sentra — Customer Reviews Sentiment Analyzer

A premium, animated customer-feedback dashboard powered by a locally running Hugging Face Transformers model. Sentra is a responsive web application built with Flask, Python, and modern frontend technologies to analyze customer reviews and identify positive, negative, and neutral sentiment.

## Features

- **Single-Review Analysis:** Analyze individual customer reviews and classify sentiment as positive, negative, or neutral.
- **CSV Batch Analysis:** Analyze up to 500 customer reviews per upload (maximum file size: 8 MB).
- **Interactive Dashboard:** View sentiment KPIs, distribution charts, and review statistics.
- **Confidence Scores:** Display model prediction scores for each review.
- **Review Management:** Search, filter, and explore analyzed customer feedback.
- **Local Persistence:** Store analyzed review results in browser local storage.
- **Responsive Interface:** Modern dark-themed dashboard with smooth animations and reduced-motion support.
- **Demo Data:** Explore the dashboard using sample customer reviews before running your own analysis.

## Technologies Used

- Python
- Flask
- Hugging Face Transformers
- PyTorch
- Natural Language Processing (NLP)
- Machine Learning
- JavaScript
- HTML5
- CSS3

## Requirements

- Windows 10/11, macOS, or Linux
- Python 3.10 or newer recommended
- Internet connection for the initial model download
- Sufficient disk space for PyTorch and model weights

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/fzahralt/customer-reviews-analyzer.git
cd customer-reviews-analyzer
```

### 2. Create a virtual environment

```powershell
python -m venv env
```

### 3. Activate the environment

**Windows PowerShell:**

```powershell
.\env\Scripts\Activate.ps1
```

If PowerShell blocks activation, use Command Prompt:

```cmd
env\Scripts\activate.bat
```

**macOS / Linux:**

```bash
source env/bin/activate
```

### 4. Install dependencies

```bash
python -m pip install -r requirements.txt
```

### 5. Configure environment variables

If needed, create a local `.env` file using `.env.example` as a reference.

Keep your `.env` file private and never upload credentials or API keys to GitHub.

### 6. Run the application

```bash
python app.py
```

### 7. Open the dashboard

Visit:

**http://127.0.0.1:5000**

Keep the terminal running while using the application.

## Run an Existing Project

If you already have the project and a virtual environment:

```powershell
.\env\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python app.py
```

The web dashboard starts through `app.py`.

## CSV Format

Your CSV file must contain a column with one of the following headers:

- `review`
- `text`
- `comment`
- `content`
- `feedback`

Example:

```csv
review
"The product quality is fantastic and delivery was quick."
"I waited two weeks and the package arrived damaged."
"It works as expected. Nothing particularly special."
```

A sample dataset is included in the repository as `sample_reviews.csv`.

## Model Details & Limitations

**Default Model:** `typeform/distilbert-base-uncased-mnli`

Sentra uses a zero-shot classification model to categorize customer feedback into three sentiment classes:

- Positive
- Negative
- Neutral

The model selects the best-fitting sentiment label without requiring a separately trained customer-review classification dataset.

The confidence score represents the model's prediction score. It is not a calibrated probability or a guarantee of correctness.

Very short comments, sarcasm, slang, mixed opinions, and domain-specific language may affect classification accuracy.

The application also performs basic input validation to reject blank and extremely short reviews.

You can change the model by setting `SENTIMENT_MODEL` in your local `.env` configuration to another compatible Hugging Face zero-shot classification model.

## Privacy & Data Handling

- Sentiment inference runs locally using the downloaded Hugging Face model.
- Customer review text is processed by the locally loaded model.
- Review text is not sent to OpenAI.
- Internet access is required for the initial model download.
- Analyzed review results are stored in the browser's local storage on the user's device.
- No personal API keys, passwords, or private credentials should be committed to this repository.

## Project Structure

```text
customer-reviews-analyzer/
│
├── app.py
├── requirements.txt
├── README.md
├── .env.example
├── .gitignore
├── sample_reviews.csv
│
├── templates/
│   └── index.html
│
└── static/
    ├── app.js
    ├── styles.css
    └── sample_reviews.csv
```

## Troubleshooting

**Flask module not found**

```bash
python -m pip install -r requirements.txt
```

**First analysis is slow**

The model may need to download its weights and initialize during the first run. Subsequent predictions can reuse the loaded model.

**Hugging Face symlink warning on Windows**

This is generally a cache-efficiency warning and does not necessarily prevent the model from working.

**Browser cannot connect**

- Make sure the Flask server is running.
- Check that port 5000 is available.
- Open `http://127.0.0.1:5000`.

## Future Improvements

- Multilingual sentiment analysis.
- Aspect-based sentiment analysis.
- Advanced customer feedback insights.
- Exportable analysis reports.
- Historical sentiment trends and analytics.

## Author

**FZahralt**

GitHub: [@fzahralt](https://github.com/fzahralt)

Developed with ❤️ by FZahralt.
