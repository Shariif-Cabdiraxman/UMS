export default function WorkspaceLoading({overview=false}:{overview?:boolean}) {
 return <div className="skeleton-page" role="status" aria-label="Loading workspace" aria-busy="true">
  {!overview&&<div className="skeleton skeleton-heading"/>}
  <div className="skeleton-cards">{Array.from({length:overview?4:3},(_,i)=><div className="skeleton" key={i}/>)}</div>
  <div className="skeleton skeleton-table">{Array.from({length:7},(_,i)=><div key={i} className="skeleton skeleton-row"/>)}</div>
  <span className="sr-only">Loading workspace</span>
 </div>;
}
