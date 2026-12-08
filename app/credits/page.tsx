import credits from "@/public/community/credits.json";
export default function PhotoCredits() {
  return <div className="page-container"><div className="page-heading"><div><h1>Photo credits</h1><p>Reference photographs for generated community profiles, posts, and listings. These images do not represent photographs uploaded by genuine members.</p></div></div><ol className="credit-list">{credits.map(photo => <li key={photo.key}><strong>{photo.title}</strong><p>{photo.author}</p><a href={photo.source} target="_blank" rel="noreferrer">Source on Wikimedia Commons</a> · <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a><p>{photo.changes}</p></li>)}</ol></div>;
}
