# Analytics Events Documentation

List of tracked events in the application:

| Event Name | Category | Label Example | Trigger Condition |
| :--- | :--- | :--- | :--- |
| `page_view` | Page | `/beranda` | Page loads or route changes |
| `form_submission` | Form | `Kotak Saran` | User successfully submits a form |
| `video_play` | Video | `Profil Pesantren (v123)` | User clicks play on a video |
| `gallery_view` | Gallery | `Kegiatan Santri` | User opens a gallery category |
| `page_scroll` | Engagement | `50%` | User scrolls past certain thresholds |
| `navigation_click` | Navigation | `Beranda` | User clicks a main menu item |
| `search` | Search | `Info Pendaftaran` | User performs a search query |
| `filter_applied` | Filter | `Kategori: Prestasi` | User applies a list filter |
| `sort_applied` | Sort | `Terbaru` | User changes sorting order |
| `share` | Social | `WhatsApp` | User shares content |
| `file_download` | Download | `Brosur_2024.pdf` | User downloads a file |
| `external_link_click`| Link | `https://facebook.com/...`| User clicks an outbound link |
| `error` | System | `API Timeout` | System logs a handled error |
| `page_performance` | Performance| `2.5s` | Track page load times |