export default function Home() {
  return (
    <section>
      <p className="topbar-label">YOUR UNIVERSITY SUPPORT PLATFORM</p>
      <h1 style={{ fontSize: "32px", marginBottom: "10px" }}>
        Welcome to EhitNet 💜
      </h1>
      <p style={{ color: "#77717e", maxWidth: "650px", lineHeight: 1.7 }}>
        A space where female students can access academic support, report
        concerns confidentially, connect with one another, and find support
        throughout university life.
      </p>

      <div
        style={{
          marginTop: "32px",
          padding: "28px",
          borderRadius: "16px",
          background: "#f4eff7",
          maxWidth: "750px",
        }}
      >
        <h2 style={{ color: "#5b2c6f", marginTop: 0 }}>
          One network. Different kinds of support.
        </h2>
        <p style={{ color: "#655d6b", lineHeight: 1.7 }}>
          EhitNet brings academic protection, confidential safeguarding,
          psychological support, and student community services together in
          one platform.
        </p>
      </div>

      <h2 style={{ fontSize: "19px", marginTop: "36px" }}>
        Our core areas
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "16px",
          marginTop: "18px",
        }}
      >
        {[
          {
            title: "Academic Protection",
            description:
              "Report missing grades, calculation errors, and request independent academic review.",
            symbol: "📚",
          },
          {
            title: "Student Safety",
            description:
              "Access a confidential pathway to report harassment, coercion, and other concerns.",
            symbol: "🛡️",
          },
          {
            title: "Psychological Support",
            description:
              "Find information and request support from university professionals.",
            symbol: "💜",
          },
          {
            title: "SisterLink Community",
            description:
              "Connect with mentors, fellow students, and freshman support resources.",
            symbol: "🤝",
          },
        ].map((area) => (
          <article
            key={area.title}
            style={{
              background: "white",
              border: "1px solid #ebe6ee",
              borderRadius: "14px",
              padding: "20px",
            }}
          >
            <div style={{ fontSize: "25px" }}>{area.symbol}</div>
            <h3 style={{ fontSize: "16px", marginBottom: "8px" }}>
              {area.title}
            </h3>
            <p
              style={{
                color: "#77717e",
                fontSize: "13px",
                lineHeight: 1.7,
                marginBottom: 0,
              }}
            >
              {area.description}
            </p>
          </article>
        ))}
      </div>

      <p style={{ color: "#99919f", fontSize: "12px", marginTop: "30px" }}>
        Prototype notice: role selection is for demonstration only. It is not
        real authentication or access control.
      </p>
    </section>
  );
}
