import ChatWidget from "@/components/ChatWidget";
import { SeljukEagleIcon } from "@/components/SeljukPattern";

export default function Home() {
  return (
    <main className="min-h-screen bg-paper">
      <header className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2.5">
           <div className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/15 text-ink">
  <SeljukEagleIcon size={20} />
</div>
            <span className="font-display text-[15px] font-semibold tracking-tight text-ink">
              Konya Büyükşehir Belediyesi
            </span>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-24">
        <p className="font-sans text-5xl font-extrabold tracking-widest bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
  HUNA AI
</p>
        <h1 className="mt-3 max-w-xl font-display text-[32px] font-semibold leading-tight text-ink md:text-[40px]">
          Kurumsal zekânız, <span className="text-[#876B13]">bir sohbet uzağında.</span>
        </h1>
        <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-ink-soft">
          Bu sayfa, sağ alt köşede yer alan{" "}
          <span className="font-medium text-ink">Huna AI</span> sohbet
          widget'ının kurumun web sitesine nasıl entegre olacağını
          göstermek amacıyla hazırlanmıştır.
        </p>

        {/* Admin Girişi Butonu */}
        <div className="mt-10">
            <a href="/admin" className="inline-flex items-center justify-center px-6 py-3 border border-ink/20 text-ink font-semibold rounded-xl hover:border-ink hover:bg-ink/5 transition-all duration-300">
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
              Admin Paneline Git
            </a>
        </div>
      </section>

      {/* Sağ Alt Chatbot */}
      <ChatWidget />
    </main>
  );
}