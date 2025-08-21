"use client"

import React, { useState, useEffect } from 'react';
import { getStudioInfo, urlFor } from '../lib/sanity';
import { PortableText } from '@portabletext/react';

const StudioPage = ({ onClose }) => {
  const [studioInfo, setStudioInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudioInfo = async () => {
      try {
        const data = await getStudioInfo();
        setStudioInfo(data);
      } catch (error) {
        console.error('Error fetching studio info:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStudioInfo();
  }, []);

  // Custom components for PortableText to handle paragraph indentation
  const portableTextComponents = {
    block: {
      normal: ({children, index}) => {
        // Check if this is the first paragraph
        const isFirstParagraph = index === 0;
        
        return (
          <p style={{ 
            textIndent: isFirstParagraph ? '0px' : '60px',
            margin: '0',
            marginBottom: '0',
            lineHeight: '1.2',
            fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
            fontWeight: 400
          }}>
            {children}
          </p>
        );
      }
    },
    marks: {
      em: ({children}) => (
        <em style={{ 
          fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
          fontStyle: 'italic',
          fontWeight: 400
        }}>
          {children}
        </em>
      ),
      strong: ({children}) => (
        <strong style={{
          fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
          fontWeight: 400
        }}>
          {children}
        </strong>
      )
    }
  };

  if (loading) {
    return (
      <div style={{
        position: 'fixed',
        top: '35px',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'white',
        zIndex: 1500
      }}>
      </div>
    );
  }

  if (!studioInfo) {
    return (
      <div style={{
        position: 'fixed',
        top: '35px',
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'white',
        zIndex: 1500,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '1.15rem'
      }}>
        No studio information found.
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed',
      top: '0', // Start from absolute top
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'white',
      zIndex: 1500,
      display: 'flex',
      fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
      fontSize: '1.15rem',
      lineHeight: 1.3,
      WebkitFontSmoothing: 'antialiased',
      MozOsxFontSmoothing: 'grayscale'
    }}>
      {/* Left side - Studio content (50%) */}
      <div style={{
        width: '50%',
        paddingTop: '60px', // Increased to account for header
        paddingLeft: '5px',
        paddingRight: '20px',
        paddingBottom: '40px',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        position: 'relative'
      }}>
        
        {/* About Us - Full width at top */}
        <div style={{ 
          paddingRight: '0px',
          marginBottom: '2rem'
        }}>
          {studioInfo.aboutUs && (
            Array.isArray(studioInfo.aboutUs) ? (
              // New Portable Text format
              <PortableText 
                value={studioInfo.aboutUs}
                components={portableTextComponents}
              />
            ) : (
              // Legacy text format fallback
              studioInfo.aboutUs.split('\n').map((paragraph, index) => {
                if (paragraph.trim() === '') return null;
                
                // Parse for italic text using *asterisks* or _underscores_
                const parseItalics = (text) => {
                  const parts = text.split(/(\*[^*]+\*|_[^_]+_)/g);
                  
                  return parts.map((part, i) => {
                    if ((part.startsWith('*') && part.endsWith('*')) || 
                        (part.startsWith('_') && part.endsWith('_'))) {
                      const content = part.slice(1, -1);
                      return (
                        <em key={i} style={{ 
                          fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
                          fontStyle: 'italic',
                          fontWeight: 400
                        }}>
                          {content}
                        </em>
                      );
                    }
                    return part;
                  });
                };
                
                return (
                  <p key={index} style={{ 
                    textIndent: index > 0 ? '60px' : '0px',
                    margin: '0',
                    marginBottom: '0',
                    lineHeight: '1.2'
                  }}>
                    {parseItalics(paragraph)}
                  </p>
                );
              })
            )
          )}
        </div>

        {/* Two column layout for contact info */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '40px',
          paddingRight: '40px',
          marginBottom: '2rem'
        }}>
          {/* Left Column - Address */}
          <div>
            <div style={{ color: 'black' }}>
              {studioInfo.address.split('\n').map((line, index) => (
                <div key={index}>{line}</div>
              ))}
            </div>
          </div>

          {/* Right Column - Contact Details */}
          <div>
            {/* Phone */}
            <div style={{ lineHeight: '1.2' }}>
              <a href={`tel:${studioInfo.phone}`} style={{ 
                color: 'black', 
                textDecoration: 'none'
              }}>
                {studioInfo.phone}
              </a>
            </div>

            {/* Email */}
            <div style={{ lineHeight: '1.2' }}>
              <a href={`mailto:${studioInfo.email}`} style={{ 
                color: 'black', 
                textDecoration: 'none'
              }}>
                {studioInfo.email}
              </a>
            </div>

            {/* Instagram with arrow */}
            <div style={{ lineHeight: '1.2' }}>
              <a 
                href={`https://instagram.com/${studioInfo.instagram ? studioInfo.instagram.replace('@', '') : ''}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ 
                  color: 'black', 
                  textDecoration: 'none'
                }}
              >
                Instagram
              </a>
              <span style={{ 
                fontSize: '0.8rem',
                marginLeft: '4px',
                fontFamily: 'ABC Arizona Mix',
                fontWeight: 400,
                verticalAlign: 'top',
                position: 'relative',
                top: '-0.1em'
              }}>↗</span>
            </div>
          </div>
        </div>

        {/* Press/Awards - Full width below the two-column layout */}
        {studioInfo.awards && studioInfo.awards.length > 0 && (
          <div style={{ paddingRight: '0px' }}>
            <div style={{ marginBottom: '1rem' }}>Press</div>
            <div style={{ lineHeight: '1.2' }}>
              {studioInfo.awards.map((award, index) => {
                // Handle both old format (string) and new format (object)
                let year, title;
                
                if (typeof award === 'string') {
                  // Old format: parse "YYYY    Publication Name"
                  const parts = award.split(/\s{2,}/);
                  year = parts[0];
                  title = parts[1] || award;
                } else {
                  // New format: structured object
                  year = award.year;
                  title = award.title;
                }
                
                return (
                  <div key={index} style={{ 
                    display: 'grid',
                    gridTemplateColumns: '60px 30px 1fr'
                  }}>
                    <span>{year}</span>
                    <span></span>
                    <span>{title}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Right side - Image full cover */}
      <div style={{
        width: '50%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        backgroundColor: 'white'
      }}>
        {studioInfo.image && (
          <img 
            src={urlFor(studioInfo.image).width(2000).quality(95).url()}
            alt="Studio"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center'
            }}
          />
        )}
      </div>
    </div>
  );
};

export default StudioPage;