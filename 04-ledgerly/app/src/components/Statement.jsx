import ScrollReveal from './bits/ScrollReveal.jsx';

// The page's one statement: its words turn from half ink to ink as it crosses the screen (word-highlight).
export default function Statement() {
  return (
    <section className="sec statement" data-moment="word-highlight" aria-label="What happens when a client pays">
      <div className="wrap">
        <ScrollReveal
          baseOpacity={0.22}
          enableBlur={false}
          baseRotation={0}
          highlightColor="#0d7480"
          containerClassName="statement__h"
          textClassName="statement__text"
          wordAnimationEnd="center center"
        >
          A client in Berlin pays €1,200. In the same second €60 moves into your tax pot, and the €1,140 left is money you can spend without a spreadsheet.
        </ScrollReveal>
      </div>
    </section>
  );
}
