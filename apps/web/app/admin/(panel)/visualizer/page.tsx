import { VisualizerTool } from '@/components/VisualizerTool';

export default function AdminVisualizerPage() {
  return (
    <>
      <div className="page-head" style={{ paddingBlock: '2rem 1.5rem' }}>
        <h1 style={{ fontSize: '1.8rem' }}>ساخت طرح برای مشتری</h1>
        <p>عکس آشپزخانه مشتری را بارگذاری کنید و طرح را همین‌جا بسازید. این درخواست‌ها با برچسب «ادمین» ذخیره می‌شوند.</p>
      </div>
      <VisualizerTool mode="admin" />
    </>
  );
}
