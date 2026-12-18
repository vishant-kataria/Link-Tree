import {useEffect, useState} from 'react';

export function PaperNotice({notice}: {notice: {id:number; text:string}}) {
  const [dismissed, setDismissed] = useState(0);
  useEffect(() => {
    if (!notice.id) return;
    const timer = setTimeout(() => setDismissed(notice.id), 3000);
    return () => clearTimeout(timer);
  }, [notice.id]);
  return <div className="notice-slot" role="status" aria-live="polite">
    {notice.id !== dismissed && <div className="paper-note" key={notice.id}>
      <span className="envelope" aria-hidden="true"/>{notice.text}
    </div>}
  </div>;
}
