package data

type Project struct {
	Name        string
	Description string
	Stack       []string
	Year        int
	Status      string
	URL         string
}

func GetProjects() []Project {
	return []Project{
		{
			Name:        "0DTE Dealer Gamma Exposure Monitor",
			Description: "A live dashboard for S&P 500 options that expire the same day. It estimates how much dealers will have to buy or sell as the index moves, and the price where that pressure flips direction. You can also replay past sessions and backtest against them.",
			Stack:       []string{"FastAPI", "Next.js", "PostgreSQL", "WebSocket"},
			Year:        2026,
			Status:      "Live",
			URL:         "https://github.com/puneet-chandna/0DTE-dealer-gamma",
		},
		{
			Name:        "Lattora",
			Description: "A terminal app for running VM placement experiments: which virtual machine should go on which server? Compare four algorithms, watch a run live, and save the inputs and results to come back to later. Works offline on Linux and Apple Silicon Macs.",
			Stack:       []string{"Python", "Textual", "Java 21", "CloudSim Plus"},
			Year:        2026,
			Status:      "Live",
			URL:         "https://github.com/puneet-chandna/Lattora",
		},
		{
			Name:        "ARGUS",
			Description: "Reads a motor insurance policy PDF, works out the broker's commission from the insurer's rate card, and shows the exact cell it came from. If the evidence isn't there, it says so instead of guessing. Built for Vaatun's Insurance Rater Agent Challenge.",
			Stack:       []string{"Next.js", "TypeScript", "Supabase", "OCR"},
			Year:        2026,
			Status:      "Live",
			URL:         "https://github.com/puneet-chandna/ARGUS",
		},
		{
			Name:        "Requests Native",
			Description: "An unofficial Rust rewrite of Python's Requests library that mirrors its API, including sessions, streaming, errors, and custom adapters. You can also skip Python and use the HTTP engine directly from Rust.",
			Stack:       []string{"Rust", "Python", "PyO3", "Tokio"},
			Year:        2026,
			Status:      "Live",
			URL:         "https://github.com/puneet-chandna/requests-native",
		},
		{
			Name:        "ASCII Video Insanity",
			Description: "What if I could watch Shrek in my terminal? This plays any video as full-color text. You can switch character sets and trade detail for smoother playback.",
			Stack:       []string{"Python", "OpenCV", "NumPy", "ANSI"},
			Year:        2025,
			Status:      "Live",
			URL:         "https://github.com/puneet-chandna/ascii-video-insanity",
		},
		{
			Name:        "Emotion-Aware Movie Recommender",
			Description: "A research notebook that reads plot descriptions, labels movies by mood, including mixed moods, and charts how they group together.",
			Stack:       []string{"Python", "Sentence-BERT", "spaCy", "Jupyter"},
			Year:        2025,
			Status:      "Live",
			URL:         "https://github.com/puneet-chandna/Emotion-Aware-Movie-Recommendation-System-Using-Hybrid-Emotional-States",
		},
		{
			Name:        "Crop Stress Detection Model",
			Description: "Spots salt stress in paddy and okra from lab measurements of the plants. It combines an attention LSTM with XGBoost and reads eight days of data at a time. On 12 plants it had never seen, it got 97% of those eight-day windows right.",
			Stack:       []string{"Python", "TensorFlow", "XGBoost", "Scikit-learn"},
			Year:        2025,
			Status:      "Live",
			URL:         "https://github.com/puneet-chandna/Crop-Stress-Detection-Model",
		},
		{
			Name:        "Water Brakes",
			Description: "Give it survey data for a piece of land and it maps where water could collect or drain. It groups the land by slope and elevation, suggests where to dig swales and trenches, and lets you download the data and a report.",
			Stack:       []string{"Streamlit", "Python", "Plotly"},
			Year:        2024,
			Status:      "Live",
			URL:         "https://water-brakes.streamlit.app/",
		},
		{
			Name:        "Terminal Portfolio",
			Description: "My portfolio over SSH. Written in Go, with keyboard navigation and a look borrowed from Tron.",
			Stack:       []string{"Go", "Bubble Tea", "Lipgloss", "Wish"},
			Year:        2025,
			Status:      "Live",
			URL:         "ssh puneet.space",
		},
	}
}
