"use client"

import React, { useState, useEffect } from 'react';
import { urlFor } from '../lib/sanity';

const ProjectOverview = ({ project, isOpen, onClose, onNextProject, onPrevProject }) => {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [initialImageIndex, setInitialImageIndex] = useState(0);
  const [preloadedImages, setPreloadedImages] = useState({});
  
  // Transition state for smooth fade between projects
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayProject, setDisplayProject] = useState(project);
  const [contentOpacity, setContentOpacity] = useState(1);

  // Filter valid images
  const validImages = displayProject?.allProjectImages ? 
    displayProject.allProjectImages.filter(img => !img._upload && img.asset) : [];

  // Handle project changes with fade transition - UPDATED TO 0.25s
  useEffect(() => {
    if (project && displayProject && project._id !== displayProject._id) {
      // Different project detected, start transition
      setIsTransitioning(true);
      setContentOpacity(0);
      
      // Wait for fade out, then update content
      setTimeout(() => {
        setDisplayProject(project);
        setCurrentImageIndex(0); // Reset to first image
        setPreloadedImages({}); // Clear preloaded images
        
        // Fade in new content
        setTimeout(() => {
          setContentOpacity(1);
          setIsTransitioning(false);
        }, 50);
      }, 250); // 250ms for content transition between projects
    } else if (project && !displayProject) {
      // Initial load
      setDisplayProject(project);
      setContentOpacity(1);
    } else if (!project) {
      // Closing
      setContentOpacity(0);
      setTimeout(() => {
        setDisplayProject(null);
      }, 250);
    }
  }, [project, displayProject]);

  useEffect(() => {
    if (isOpen) {
      // Add class immediately when opening
      document.body.classList.add('project-overview-open');
    } else {
      // REMOVE CLASS IMMEDIATELY when closing for simultaneous transition
      document.body.classList.remove('project-overview-open');
    }
    
    if (galleryOpen) {
      document.body.classList.add('gallery-open');
    } else {
      document.body.classList.remove('gallery-open');
    }
    
    return () => {
      document.body.classList.remove('gallery-open');
      document.body.classList.remove('project-overview-open');
    };
  }, [isOpen, galleryOpen]);

  // Preload all images when component mounts or project changes
  useEffect(() => {
    if (!isOpen || !displayProject) return;

    const preloadImages = async () => {
      const currentValidImages = displayProject?.allProjectImages ? 
        displayProject.allProjectImages.filter(img => !img._upload && img.asset) : [];
      
      const imagePromises = currentValidImages.map((image, index) => {
        return new Promise((resolve) => {
          const img = new Image();
          const url = urlFor(image).width(2000).quality(95).url();
          img.onload = () => {
            setPreloadedImages(prev => ({
              ...prev,
              [index]: url
            }));
            resolve();
          };
          img.onerror = () => resolve(); // Still resolve on error to not block other images
          img.src = url;
        });
      });

      await Promise.all(imagePromises);
    };

    if (validImages.length > 0) {
      preloadImages();
    }
  }, [isOpen, displayProject, validImages]);

  // Additional aggressive preloading when gallery opens
  useEffect(() => {
    if (galleryOpen && validImages.length > 0) {
      // Preload next and previous images with priority
      const preloadAdjacent = () => {
        const nextIndex = (currentImageIndex + 1) % validImages.length;
        const prevIndex = currentImageIndex === 0 ? validImages.length - 1 : currentImageIndex - 1;
        
        // Preload next image
        if (!preloadedImages[nextIndex]) {
          const nextImg = new Image();
          nextImg.src = urlFor(validImages[nextIndex]).width(2000).quality(95).url();
        }
        
        // Preload previous image
        if (!preloadedImages[prevIndex]) {
          const prevImg = new Image();
          prevImg.src = urlFor(validImages[prevIndex]).width(2000).quality(95).url();
        }

        // Preload next 2 and previous 2 for smoother experience
        const next2Index = (currentImageIndex + 2) % validImages.length;
        const prev2Index = currentImageIndex <= 1 ? validImages.length - (2 - currentImageIndex) : currentImageIndex - 2;
        
        if (!preloadedImages[next2Index]) {
          const next2Img = new Image();
          next2Img.src = urlFor(validImages[next2Index]).width(2000).quality(95).url();
        }
        
        if (!preloadedImages[prev2Index]) {
          const prev2Img = new Image();
          prev2Img.src = urlFor(validImages[prev2Index]).width(2000).quality(95).url();
        }
      };

      preloadAdjacent();
    }
  }, [galleryOpen, currentImageIndex, validImages, preloadedImages]);

  const openGallery = (imageIndex) => {
    setCurrentImageIndex(imageIndex);
    setInitialImageIndex(imageIndex);
    setGalleryOpen(true);
  };

  const closeGallery = () => {
    setGalleryOpen(false);
    setCurrentImageIndex(0);
  };

  const nextImage = () => {
    setCurrentImageIndex(prev => {
      const newIndex = prev === validImages.length - 1 ? 0 : prev + 1;
      return newIndex;
    });
  };

  const prevImage = () => {
    setCurrentImageIndex(prev => {
      const newIndex = prev === 0 ? validImages.length - 1 : prev - 1;
      return newIndex;
    });
  };

  const handleNextProjectClick = () => {
    if (!isTransitioning) {
      onNextProject();
    }
  };

  const handlePrevProjectClick = () => {
    if (!isTransitioning) {
      onPrevProject();
    }
  };

  // Always render the component, just hidden when not open
  return (
    <>
      {/* Project Overview - 50/50 Split */}
      <div className={`project-overview-overlay ${isOpen ? 'open' : ''}`}>
        {/* Project Number and Title - top left */}
        <div className="" 
          style={{ 
            position: 'fixed',
            top: '5px',
            left: '5px',
            zIndex: 2001,
            fontSize: '1.15rem',
            fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            display: 'flex',
            gap: '30px',
            opacity: contentOpacity,
            transition: 'opacity 0.25s ease'
          }}
        >
          {displayProject?.projectNumber && (
            <>
              <span>{displayProject.projectNumber}</span>
              <span>{displayProject.title}</span>
            </>
          )}
          {!displayProject?.projectNumber && (
            <span>{displayProject?.title || ''}</span>
          )}
        </div>

        {/* Content Container */}
        <div style={{
          display: 'flex',
          width: '100%',
          height: '100vh',
          opacity: contentOpacity,
          transition: 'opacity 0.25s ease'
        }}>
          {/* Left Side - Project Description (50%) */}
          <div style={{
            width: '50%',
            padding: 'calc(3px + 2.9rem) 10px 40px 5px',
            overflowY: 'auto',
            fontSize: '1.15rem',
            fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
            lineHeight: 1.3,
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            position: 'relative',
            borderRight: '1px solid black'
          }}>
            <div>
              {displayProject?.projectDescription || ''}
            </div>
            
            {/* CLOSE BUTTON - SVG Cross - TOP RIGHT OF LEFT PANEL */}
            <div 
              onClick={onClose}
              style={{
                position: 'absolute',
                top: '5px',
                right: '5px',
                cursor: 'pointer',
                width: '20px',
                height: '20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <svg 
                width="16" 
                height="16" 
                viewBox="0 0 16 16" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
              >
                <line 
                  x1="1" 
                  y1="1" 
                  x2="15" 
                  y2="15" 
                  stroke="black" 
                  strokeWidth="1"
                />
                <line 
                  x1="15" 
                  y1="1" 
                  x2="1" 
                  y2="15" 
                  stroke="black" 
                  strokeWidth="1"
                />
              </svg>
            </div>
          </div>

          {/* Right Side - Thumbnails (50%) */}
          <div style={{
            width: '50%',
            padding: '22px 10px 40px 10px',
            overflowY: 'auto',
            height: '100%',
            position: 'relative'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(70px, 1fr))',
              gap: '10px',
              rowGap: '25px',
              width: '100%'
            }}>
              {validImages.map((image, index) => (
                <div
                  key={`${displayProject?._id}-${index}`}
                  style={{
                    position: 'relative',
                    cursor: 'pointer',
                    width: '100%'
                  }}
                  onClick={() => openGallery(index)}
                >
                  {/* Index number above image */}
                  <div style={{
                    position: 'absolute',
                    top: '-18px',
                    left: '0px',
                    fontSize: '0.825rem',
                    color: 'black',
                    fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
                    fontWeight: 400,
                    lineHeight: '1.2',
                    pointerEvents: 'none',
                    zIndex: 10
                  }}>
                    {index + 1}
                  </div>
                  
                  <img
                    src={urlFor(image).width(200).quality(90).url()}
                    alt={image.alt || `${displayProject?.title || 'Project'} image ${index + 1}`}
                    style={{
                      width: '100%',
                      height: 'auto',
                      display: 'block',
                      backgroundColor: '#f5f5f5'
                    }}
                  />
                </div>
              ))}
            </div>
            
            {/* Next project link - bottom right of right side */}
            <div 
              onClick={handleNextProjectClick}
              style={{
                position: 'fixed',
                bottom: '20px',
                right: '10px',
                fontSize: '1.15rem',
                fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
                cursor: isTransitioning ? 'wait' : 'pointer',
                WebkitFontSmoothing: 'antialiased',
                MozOsxFontSmoothing: 'grayscale',
                opacity: isTransitioning ? 0.5 : 1,
                transition: 'opacity 0.25s ease'
              }}
            >
              Next project →
            </div>
          </div>
        </div>
      </div>

      {/* Gallery Overlay */}
      {galleryOpen && (
        <div className="gallery-overlay" 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'white',
            zIndex: 3000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale'
          }}
          onClick={closeGallery}>
          
          <div style={{
            width: '100%',
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative'
          }}>
            <img 
              src={preloadedImages[currentImageIndex] || urlFor(validImages[currentImageIndex]).width(2000).quality(95).url()}
              alt={displayProject?.title || ''}
              className="gallery-image"
              style={{
                maxHeight: '90vh',
                maxWidth: '75vw',
                objectFit: 'contain'
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          
          {/* Gallery Header - Just slide number in top left, no title */}
          <div className="site-text header-item header-left" style={{
            position: 'fixed',
            top: '5px',
            left: '10px',
            zIndex: 3001,
            fontSize: '1.2rem',
            fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale'
          }}>
            {currentImageIndex + 1}
          </div>
          
          <div className="site-text header-item header-right" 
            onClick={closeGallery} 
            style={{ 
              cursor: 'pointer',
              position: 'fixed',
              top: '8px',
              right: '5px',
              zIndex: 3001,
              width: '20px',
              height: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
            <svg 
              width="16" 
              height="16" 
              viewBox="0 0 16 16" 
              fill="none" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <line 
                x1="1" 
                y1="1" 
                x2="15" 
                y2="15" 
                stroke="black" 
                strokeWidth="1"
              />
              <line 
                x1="15" 
                y1="1" 
                x2="1" 
                y2="15" 
                stroke="black" 
                strokeWidth="1"
              />
            </svg>
          </div>
          
          <div className="gallery-nav-left" 
            onClick={(e) => { e.stopPropagation(); prevImage(); }} 
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: '50%',
              height: '100%',
              cursor: 'w-resize'
            }}
          />
          <div className="gallery-nav-right" 
            onClick={(e) => { e.stopPropagation(); nextImage(); }} 
            style={{
              position: 'absolute',
              right: 0,
              top: 0,
              width: '50%',
              height: '100%',
              cursor: 'e-resize'
            }}
          />
        </div>
      )}
    </>
  );
};

export default ProjectOverview;