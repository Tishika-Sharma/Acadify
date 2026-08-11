export default function Dashboard() {
    
  return (
    <div className="min-h-screen bg-[#14112B] text-white grid grid-cols-[240px_1fr_360px] gap-6 p-6">
      {/* Left sidebar nav */}
      <aside className="space-y-4">
        <div className="font-heading text-xl">StudyCompanion</div>
        <nav className="flex flex-col gap-2 text-sm">
          <a href="/dashboard">Home</a>
          <a href="/calendar">Calendar</a>
          <a href="/trends">Trends</a>
        </nav>
      </aside>

      {/* Main content */}
      <main className="space-y-8">
        <div className="bg-[#FF6B5B]/10 border border-[#FF6B5B]/30 rounded-xl p-4 text-sm">
          Today's focus: steady day, stick to today's plan.
        </div>

        <section>
          <h2 className="font-heading text-lg mb-3">Subjects</h2>
          <div className="grid grid-cols-4 gap-4">
            {/* SubjectCard x N */}
          </div>
        </section>

        <section>
          <h2 className="font-heading text-lg mb-3">Today's Sessions</h2>
          <div className="grid grid-cols-2 gap-4">
            {/* SessionCard x N */}
          </div>
        </section>
      </main>

      {/* Right rail */}
      <aside className="space-y-6">
        <div className="bg-[#211C3D] rounded-xl p-4">{/* CapacityRing */}</div>
        <div className="bg-[#211C3D] rounded-xl p-4">{/* CheckInCard */}</div>
      </aside>
    </div>
  );
}