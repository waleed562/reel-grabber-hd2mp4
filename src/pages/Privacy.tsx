import React from "react";

const Privacy: React.FC = () => {
  React.useEffect(() => {
    document.title = "Privacy Policy | InstaSaver";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", "Privacy policy for InstaSaver — learn how we handle your data and keep you safe.");
  }, []);

  return (
    <main className="min-h-[60vh] container mx-auto py-10">
      <article className="max-w-3xl">
        <h1>Privacy Policy</h1>
        <p>
          We respect your privacy. InstaSaver does not require an account and does not store personal information. Links you paste are processed securely and are not retained after use.
        </p>
        <h2>Information We Collect</h2>
        <p>
          We may collect minimal analytics (pages visited, device type) to improve performance. No personally identifying information is stored.
        </p>
        <h2>Cookies</h2>
        <p>
          We use essential cookies only to ensure basic functionality. We do not use tracking cookies.
        </p>
        <h2>Contact</h2>
        <p>
          For questions, reach us at <a href="mailto:contact@example.com">contact@example.com</a>.
        </p>
        <p className="text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
      </article>
    </main>
  );
};

export default Privacy;
