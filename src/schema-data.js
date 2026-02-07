/**
 * Curated Schema.org subset with Japanese translations.
 * Used as default data and as overlay for i18n when full vocab is loaded.
 *
 * Format: { TypeName: { parent, desc, ja, own: [{ n, r, ja }] } }
 *   n = property name
 *   r = expected types (rangeIncludes)
 *   ja = Japanese description
 */
export const CURATED = {
  Thing: { parent: null, desc: "The most generic type of item", ja: "すべてのスキーマ型の基底型", own: [
    { n:"name", r:["Text"], ja:"名称" },{ n:"description", r:["Text","TextObject"], ja:"説明" },{ n:"url", r:["URL"], ja:"URL" },
    { n:"image", r:["ImageObject","URL"], ja:"画像" },{ n:"identifier", r:["Text","URL","PropertyValue"], ja:"識別子" },
    { n:"sameAs", r:["URL"], ja:"同一リソース" },{ n:"alternateName", r:["Text"], ja:"別名" },
    { n:"additionalType", r:["Text","URL"], ja:"追加型" },{ n:"mainEntityOfPage", r:["CreativeWork","URL"], ja:"主要エンティティ" },
    { n:"subjectOf", r:["CreativeWork","Event"], ja:"対象" },{ n:"potentialAction", r:["Action"], ja:"可能なアクション" },
    { n:"disambiguatingDescription", r:["Text"], ja:"曖昧さ回避の説明" },
  ]},
  Action: { parent: "Thing", desc: "An action performed by an agent", ja: "行動・操作", own: [
    { n:"agent", r:["Organization","Person"], ja:"実行者" },{ n:"object", r:["Thing"], ja:"対象物" },
    { n:"target", r:["URL","EntryPoint"], ja:"ターゲット" },{ n:"result", r:["Thing"], ja:"結果" },
    { n:"instrument", r:["Thing"], ja:"手段" },{ n:"actionStatus", r:["ActionStatusType"], ja:"状態" },
    { n:"startTime", r:["DateTime","Time"], ja:"開始時刻" },{ n:"endTime", r:["DateTime","Time"], ja:"終了時刻" },
    { n:"participant", r:["Organization","Person"], ja:"参加者" },
    { n:"location", r:["Place","PostalAddress","Text"], ja:"場所" },{ n:"error", r:["Thing"], ja:"エラー" },
  ]},
  CreativeWork: { parent: "Thing", desc: "The most generic kind of creative work", ja: "創作物・著作物", own: [
    { n:"author", r:["Organization","Person"], ja:"著者" },{ n:"publisher", r:["Organization","Person"], ja:"発行者" },
    { n:"datePublished", r:["Date","DateTime"], ja:"公開日" },{ n:"dateCreated", r:["Date","DateTime"], ja:"作成日" },
    { n:"dateModified", r:["Date","DateTime"], ja:"更新日" },{ n:"headline", r:["Text"], ja:"見出し" },
    { n:"keywords", r:["Text","URL","DefinedTerm"], ja:"キーワード" },{ n:"inLanguage", r:["Text","Language"], ja:"言語" },
    { n:"license", r:["CreativeWork","URL"], ja:"ライセンス" },{ n:"about", r:["Thing"], ja:"主題" },
    { n:"genre", r:["Text","URL"], ja:"ジャンル" },{ n:"copyrightHolder", r:["Organization","Person"], ja:"著作権者" },
    { n:"encoding", r:["MediaObject"], ja:"エンコーディング" },{ n:"hasPart", r:["CreativeWork"], ja:"部分" },
    { n:"isPartOf", r:["CreativeWork","URL"], ja:"所属" },{ n:"text", r:["Text"], ja:"テキスト" },
    { n:"review", r:["Review"], ja:"レビュー" },{ n:"aggregateRating", r:["AggregateRating"], ja:"集約評価" },
    { n:"comment", r:["Comment"], ja:"コメント" },{ n:"editor", r:["Person"], ja:"編集者" },
    { n:"contributor", r:["Organization","Person"], ja:"貢献者" },
  ]},
  Event: { parent: "Thing", desc: "An event happening at a certain time and location", ja: "イベント・催し物", own: [
    { n:"startDate", r:["Date","DateTime"], ja:"開始日" },{ n:"endDate", r:["Date","DateTime"], ja:"終了日" },
    { n:"location", r:["Place","PostalAddress","Text"], ja:"開催場所" },
    { n:"organizer", r:["Organization","Person"], ja:"主催者" },{ n:"performer", r:["Organization","Person"], ja:"出演者" },
    { n:"attendee", r:["Organization","Person"], ja:"参加者" },{ n:"eventStatus", r:["EventStatusType"], ja:"状態" },
    { n:"offers", r:["Offer"], ja:"オファー" },{ n:"duration", r:["Duration"], ja:"期間" },
    { n:"superEvent", r:["Event"], ja:"親イベント" },{ n:"subEvent", r:["Event"], ja:"子イベント" },
    { n:"about", r:["Thing"], ja:"テーマ" },
  ]},
  Intangible: { parent: "Thing", desc: "Utility class for intangible things", ja: "無形のもの", own: [] },
  Organization: { parent: "Thing", desc: "An organization such as a school, NGO, corporation", ja: "組織・団体", own: [
    { n:"address", r:["PostalAddress","Text"], ja:"住所" },{ n:"email", r:["Text"], ja:"メール" },
    { n:"telephone", r:["Text"], ja:"電話番号" },{ n:"logo", r:["ImageObject","URL"], ja:"ロゴ" },
    { n:"founder", r:["Person"], ja:"創設者" },{ n:"foundingDate", r:["Date"], ja:"設立日" },
    { n:"employee", r:["Person"], ja:"従業員" },{ n:"member", r:["Organization","Person"], ja:"メンバー" },
    { n:"memberOf", r:["Organization"], ja:"所属先" },{ n:"parentOrganization", r:["Organization"], ja:"親組織" },
    { n:"subOrganization", r:["Organization"], ja:"子組織" },{ n:"numberOfEmployees", r:["QuantitativeValue"], ja:"従業員数" },
    { n:"location", r:["Place","PostalAddress"], ja:"所在地" },{ n:"contactPoint", r:["ContactPoint"], ja:"連絡先" },
    { n:"brand", r:["Brand","Organization"], ja:"ブランド" },{ n:"review", r:["Review"], ja:"レビュー" },
    { n:"legalName", r:["Text"], ja:"法人名" },{ n:"taxID", r:["Text"], ja:"納税者番号" },
  ]},
  Person: { parent: "Thing", desc: "A person", ja: "人物", own: [
    { n:"givenName", r:["Text"], ja:"名" },{ n:"familyName", r:["Text"], ja:"姓" },
    { n:"email", r:["Text"], ja:"メール" },{ n:"telephone", r:["Text"], ja:"電話番号" },
    { n:"address", r:["PostalAddress","Text"], ja:"住所" },{ n:"birthDate", r:["Date"], ja:"生年月日" },
    { n:"deathDate", r:["Date"], ja:"没年月日" },{ n:"gender", r:["GenderType","Text"], ja:"性別" },
    { n:"nationality", r:["Country"], ja:"国籍" },{ n:"jobTitle", r:["Text"], ja:"職位" },
    { n:"worksFor", r:["Organization"], ja:"勤務先" },{ n:"alumniOf", r:["Organization"], ja:"出身校" },
    { n:"knows", r:["Person"], ja:"知人" },{ n:"spouse", r:["Person"], ja:"配偶者" },
    { n:"children", r:["Person"], ja:"子" },{ n:"parent", r:["Person"], ja:"親" },
    { n:"affiliation", r:["Organization"], ja:"所属" },{ n:"award", r:["Text"], ja:"受賞歴" },
  ]},
  Place: { parent: "Thing", desc: "Entities with physical extension", ja: "場所・地点", own: [
    { n:"address", r:["PostalAddress","Text"], ja:"住所" },{ n:"geo", r:["GeoCoordinates"], ja:"位置情報" },
    { n:"telephone", r:["Text"], ja:"電話" },{ n:"containedInPlace", r:["Place"], ja:"含まれる場所" },
    { n:"containsPlace", r:["Place"], ja:"含む場所" },{ n:"latitude", r:["Number","Text"], ja:"緯度" },
    { n:"longitude", r:["Number","Text"], ja:"経度" },{ n:"review", r:["Review"], ja:"レビュー" },
    { n:"photo", r:["ImageObject","Photograph"], ja:"写真" },
  ]},
  Product: { parent: "Thing", desc: "Any offered product or service", ja: "製品・商品", own: [
    { n:"brand", r:["Brand","Organization"], ja:"ブランド" },{ n:"manufacturer", r:["Organization"], ja:"メーカー" },
    { n:"model", r:["Text"], ja:"モデル" },{ n:"sku", r:["Text"], ja:"SKU" },
    { n:"gtin", r:["Text","URL"], ja:"GTIN" },{ n:"color", r:["Text"], ja:"色" },
    { n:"material", r:["Text"], ja:"素材" },{ n:"weight", r:["QuantitativeValue"], ja:"重量" },
    { n:"offers", r:["Offer"], ja:"オファー" },{ n:"review", r:["Review"], ja:"レビュー" },
    { n:"aggregateRating", r:["AggregateRating"], ja:"集約評価" },{ n:"category", r:["Text","Thing","URL"], ja:"カテゴリ" },
  ]},
  Article: { parent: "CreativeWork", desc: "An article", ja: "記事", own: [
    { n:"articleBody", r:["Text"], ja:"本文" },{ n:"articleSection", r:["Text"], ja:"セクション" },
    { n:"wordCount", r:["Integer"], ja:"語数" },
  ]},
  Book: { parent: "CreativeWork", desc: "A book", ja: "書籍", own: [
    { n:"isbn", r:["Text"], ja:"ISBN" },{ n:"bookEdition", r:["Text"], ja:"版" },
    { n:"illustrator", r:["Person"], ja:"イラストレーター" },{ n:"numberOfPages", r:["Integer"], ja:"ページ数" },
  ]},
  Movie: { parent: "CreativeWork", desc: "A movie", ja: "映画", own: [
    { n:"actor", r:["Person"], ja:"俳優" },{ n:"director", r:["Person"], ja:"監督" },
    { n:"duration", r:["Duration"], ja:"上映時間" },{ n:"musicBy", r:["Person"], ja:"音楽" },
    { n:"producer", r:["Organization","Person"], ja:"プロデューサー" },
    { n:"productionCompany", r:["Organization"], ja:"制作会社" },{ n:"trailer", r:["VideoObject"], ja:"予告編" },
  ]},
  MediaObject: { parent: "CreativeWork", desc: "A media object", ja: "メディアオブジェクト", own: [
    { n:"contentUrl", r:["URL"], ja:"コンテンツURL" },{ n:"encodingFormat", r:["Text","URL"], ja:"形式" },
    { n:"contentSize", r:["Text"], ja:"サイズ" },{ n:"width", r:["QuantitativeValue"], ja:"幅" },
    { n:"height", r:["QuantitativeValue"], ja:"高さ" },{ n:"duration", r:["Duration"], ja:"長さ" },
    { n:"embedUrl", r:["URL"], ja:"埋め込みURL" },{ n:"uploadDate", r:["Date","DateTime"], ja:"アップロード日" },
  ]},
  SoftwareApplication: { parent: "CreativeWork", desc: "A software application", ja: "アプリ", own: [
    { n:"applicationCategory", r:["Text","URL"], ja:"カテゴリ" },{ n:"operatingSystem", r:["Text"], ja:"OS" },
    { n:"downloadUrl", r:["URL"], ja:"ダウンロードURL" },{ n:"softwareVersion", r:["Text"], ja:"バージョン" },
    { n:"offers", r:["Offer"], ja:"オファー" },
  ]},
  WebPage: { parent: "CreativeWork", desc: "A web page", ja: "Webページ", own: [
    { n:"breadcrumb", r:["BreadcrumbList","Text"], ja:"パンくず" },
    { n:"primaryImageOfPage", r:["ImageObject"], ja:"メイン画像" },{ n:"lastReviewed", r:["Date"], ja:"最終レビュー日" },
  ]},
  WebSite: { parent: "CreativeWork", desc: "A WebSite", ja: "Webサイト", own: [{ n:"issn", r:["Text"], ja:"ISSN" }] },
  Review: { parent: "CreativeWork", desc: "A review", ja: "レビュー", own: [
    { n:"itemReviewed", r:["Thing"], ja:"レビュー対象" },{ n:"reviewRating", r:["Rating"], ja:"評価" },
    { n:"reviewBody", r:["Text"], ja:"レビュー本文" },
  ]},
  HowTo: { parent: "CreativeWork", desc: "Instructions", ja: "手順説明", own: [
    { n:"estimatedCost", r:["Text"], ja:"概算費用" },{ n:"totalTime", r:["Duration"], ja:"合計時間" },
    { n:"step", r:["Text"], ja:"ステップ" },{ n:"supply", r:["Text"], ja:"材料" },{ n:"tool", r:["Text"], ja:"道具" },
  ]},
  MusicRecording: { parent: "CreativeWork", desc: "A music recording", ja: "楽曲録音", own: [
    { n:"byArtist", r:["Person"], ja:"アーティスト" },{ n:"duration", r:["Duration"], ja:"長さ" },
    { n:"inAlbum", r:["MusicAlbum"], ja:"収録アルバム" },
  ]},
  Dataset: { parent: "CreativeWork", desc: "A dataset", ja: "データセット", own: [
    { n:"distribution", r:["DataDownload"], ja:"配布" },{ n:"variableMeasured", r:["Text"], ja:"測定変数" },
  ]},
  Recipe: { parent: "HowTo", desc: "A recipe", ja: "レシピ", own: [
    { n:"cookTime", r:["Duration"], ja:"調理時間" },{ n:"cookingMethod", r:["Text"], ja:"調理法" },
    { n:"recipeCategory", r:["Text"], ja:"カテゴリ" },{ n:"recipeCuisine", r:["Text"], ja:"料理の種類" },
    { n:"recipeIngredient", r:["Text"], ja:"材料" },{ n:"recipeYield", r:["Text"], ja:"分量" },
  ]},
  ImageObject: { parent: "MediaObject", desc: "An image file", ja: "画像", own: [
    { n:"caption", r:["Text"], ja:"キャプション" },{ n:"exifData", r:["Text"], ja:"EXIF" },
  ]},
  VideoObject: { parent: "MediaObject", desc: "A video file", ja: "動画", own: [
    { n:"caption", r:["Text"], ja:"キャプション" },{ n:"director", r:["Person"], ja:"監督" },
    { n:"transcript", r:["Text"], ja:"文字起こし" },
  ]},
  AudioObject: { parent: "MediaObject", desc: "An audio file", ja: "音声", own: [
    { n:"caption", r:["Text"], ja:"キャプション" },{ n:"transcript", r:["Text"], ja:"文字起こし" },
  ]},
  NewsArticle: { parent: "Article", desc: "A news article", ja: "ニュース記事", own: [
    { n:"dateline", r:["Text"], ja:"日付行" },{ n:"printEdition", r:["Text"], ja:"印刷版" },
  ]},
  BlogPosting: { parent: "Article", desc: "A blog post", ja: "ブログ記事", own: [] },
  LocalBusiness: { parent: "Organization", desc: "A local business", ja: "ローカルビジネス", own: [
    { n:"openingHours", r:["Text"], ja:"営業時間" },{ n:"priceRange", r:["Text"], ja:"価格帯" },
    { n:"geo", r:["GeoCoordinates"], ja:"位置" },
  ]},
  EducationalOrganization: { parent: "Organization", desc: "An educational organization", ja: "教育機関", own: [
    { n:"alumni", r:["Person"], ja:"卒業生" },
  ]},
  Restaurant: { parent: "LocalBusiness", desc: "A restaurant", ja: "レストラン", own: [
    { n:"acceptsReservations", r:["Boolean","Text"], ja:"予約可否" },{ n:"hasMenu", r:["Text","URL"], ja:"メニュー" },
    { n:"servesCuisine", r:["Text"], ja:"提供料理" },
  ]},
  Offer: { parent: "Intangible", desc: "An offer to transfer rights to an item", ja: "オファー", own: [
    { n:"price", r:["Number","Text"], ja:"価格" },{ n:"priceCurrency", r:["Text"], ja:"通貨" },
    { n:"availability", r:["ItemAvailability"], ja:"在庫状況" },
    { n:"itemOffered", r:["CreativeWork","Event","Product","Service","Thing"], ja:"対象商品" },
    { n:"seller", r:["Organization","Person"], ja:"販売者" },
    { n:"validFrom", r:["Date","DateTime"], ja:"有効開始日" },{ n:"validThrough", r:["Date","DateTime"], ja:"有効終了日" },
  ]},
  Service: { parent: "Intangible", desc: "A service", ja: "サービス", own: [
    { n:"provider", r:["Organization","Person"], ja:"提供者" },{ n:"serviceType", r:["Text"], ja:"種別" },
    { n:"brand", r:["Organization"], ja:"ブランド" },{ n:"offers", r:["Offer"], ja:"オファー" },
    { n:"review", r:["Review"], ja:"レビュー" },
  ]},
  Rating: { parent: "Intangible", desc: "A rating", ja: "評価値", own: [
    { n:"ratingValue", r:["Number","Text"], ja:"評価値" },{ n:"bestRating", r:["Number","Text"], ja:"最高値" },
    { n:"worstRating", r:["Number","Text"], ja:"最低値" },
  ]},
  AggregateRating: { parent: "Rating", desc: "Aggregate rating", ja: "集約評価", own: [
    { n:"itemReviewed", r:["Thing"], ja:"レビュー対象" },{ n:"ratingCount", r:["Integer"], ja:"評価数" },
    { n:"reviewCount", r:["Integer"], ja:"レビュー数" },
  ]},
  StructuredValue: { parent: "Intangible", desc: "Structured values", ja: "構造化値", own: [] },
  ContactPoint: { parent: "StructuredValue", desc: "A contact point", ja: "連絡先", own: [
    { n:"contactType", r:["Text"], ja:"種別" },{ n:"email", r:["Text"], ja:"メール" },
    { n:"telephone", r:["Text"], ja:"電話番号" },
  ]},
  PostalAddress: { parent: "ContactPoint", desc: "A mailing address", ja: "住所", own: [
    { n:"streetAddress", r:["Text"], ja:"番地" },{ n:"addressLocality", r:["Text"], ja:"市区町村" },
    { n:"addressRegion", r:["Text"], ja:"都道府県" },{ n:"postalCode", r:["Text"], ja:"郵便番号" },
    { n:"addressCountry", r:["Text"], ja:"国" },
  ]},
  GeoCoordinates: { parent: "StructuredValue", desc: "Geographic coordinates", ja: "座標", own: [
    { n:"latitude", r:["Number","Text"], ja:"緯度" },{ n:"longitude", r:["Number","Text"], ja:"経度" },
    { n:"elevation", r:["Number","Text"], ja:"標高" },
  ]},
  ItemList: { parent: "Intangible", desc: "A list of items", ja: "リスト", own: [
    { n:"itemListElement", r:["ListItem","Text","Thing"], ja:"リスト要素" },{ n:"numberOfItems", r:["Integer"], ja:"項目数" },
  ]},
  BreadcrumbList: { parent: "ItemList", desc: "A BreadcrumbList", ja: "パンくず", own: [] },
  ListItem: { parent: "Intangible", desc: "A list item", ja: "リスト項目", own: [
    { n:"item", r:["Thing"], ja:"項目" },{ n:"position", r:["Integer","Text"], ja:"位置" },
  ]},
  TradeAction: { parent: "Action", desc: "Trade", ja: "取引", own: [
    { n:"price", r:["Number","Text"], ja:"価格" },{ n:"priceCurrency", r:["Text"], ja:"通貨" },
  ]},
  BuyAction: { parent: "TradeAction", desc: "Buying", ja: "購入", own: [
    { n:"seller", r:["Organization","Person"], ja:"販売者" },
  ]},
  SearchAction: { parent: "Action", desc: "Searching", ja: "検索", own: [
    { n:"query", r:["Text"], ja:"クエリ" },
  ]},
  FAQPage: { parent: "WebPage", desc: "A FAQ page", ja: "FAQ", own: [] },
  MusicPlaylist: { parent: "CreativeWork", desc: "A music playlist", ja: "プレイリスト", own: [
    { n:"numTracks", r:["Integer"], ja:"曲数" },{ n:"track", r:["MusicRecording"], ja:"トラック" },
  ]},
  MusicAlbum: { parent: "MusicPlaylist", desc: "A music album", ja: "アルバム", own: [
    { n:"byArtist", r:["Person"], ja:"アーティスト" },
  ]},
};

// Primitive / DataType names that are NOT schema types (used for filtering)
export const PRIMITIVES = new Set([
  "Text","URL","Number","Integer","Float","Boolean","Date","DateTime","Time","Duration",
  "ActionStatusType","EventStatusType","ItemAvailability","GenderType",
  "Language","DefinedTerm","Country","Brand","EntryPoint","Photograph",
  "DataDownload","QuantitativeValue","PropertyValue","TextObject","Comment",
]);
