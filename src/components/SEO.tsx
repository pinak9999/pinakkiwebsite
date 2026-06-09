import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title: string;
  description: string;
  image?: string;
  url?: string;
  structuredData?: Record<string, any>;
}

export default function SEO({ title, description, image, url, structuredData }: SEOProps) {
  const siteUrl = 'https://neeluvorafashion.com';
  const defaultImage = `${siteUrl}/pwa-512x512.svg`;
  const canonicalUrl = url ? `${siteUrl}${url}` : siteUrl;

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image || defaultImage} />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={canonicalUrl} />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={description} />
      <meta property="twitter:image" content={image || defaultImage} />

      {/* hreflang for internationalization */}
      <link rel="alternate" href={canonicalUrl} hrefLang="en-IN" />
      <link rel="alternate" href={canonicalUrl} hrefLang="en-US" />
      <link rel="alternate" href={canonicalUrl} hrefLang="en-GB" />

      {/* Structured Data */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
}
