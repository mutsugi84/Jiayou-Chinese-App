import copy from "@/i18n/vi.json";

// Biểu mẫu GET thuần: hoạt động cả khi chưa tải JavaScript, mở /lookup?q=…
export function HomeSearch() {
  const text = copy.today;
  return <form className="home-search" role="search" action="/lookup" method="get">
    <label htmlFor="home-search-input">{text.searchLabel}</label>
    <div className="home-search-row">
      <input id="home-search-input" name="q" type="search" maxLength={60} autoComplete="off"
        placeholder={text.searchHint} lang="vi"/>
      <button type="submit" data-variant="secondary">{text.searchButton}</button>
    </div>
  </form>;
}
