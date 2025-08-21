"use client"

import React, { useState, useEffect } from 'react';
import { urlFor } from '../lib/sanity';

const ArchiveOverlay = ({ isOpen, onClose, projects, projectsLoading }) => {
  const [hoveredProject, setHoveredProject] = useState(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [currentProject, setCurrentProject] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Generate project numbers consistently
  const generateProjectNumbers = (projectList) => {
    const projectNumbers = {};
    projectList.forEach((project, index) => {
      if (!projectNumbers[project._id]) {
        // Use project index + hash of _id for consistent number generation
        const seed = index + project._id.length;
        projectNumbers[project._id] = 10 + (seed * 7) % 90; // Two digit number (10-99)
      }
    });
    return projectNumbers;
  };

  const projectNumbers = generateProjectNumbers(projects);

  useEffect(() => {
    if (galleryOpen) {
      document.body.classList.add('gallery-open');
    } else {
      document.body.classList.remove('gallery-open');
    }
  }, [galleryOpen]);

  const openGallery = (project, imageIndex) => {
    // Use only images for the gallery (no videos)
    const processedImages = project.allProjectImages.filter(img => !img._upload && img.asset);
    if (processedImages.length === 0) return;
    
    const adjustedIndex = Math.min(imageIndex, processedImages.length - 1);
    setCurrentProject({...project, images: processedImages});
    setCurrentImageIndex(adjustedIndex);
    setGalleryOpen(true);
  };

  const closeGallery = () => {
    setGalleryOpen(false);
    setCurrentProject(null);
    setCurrentImageIndex(0);
  };

  const nextImage = () => {
    if (currentProject?.images) {
      setCurrentImageIndex(prev => prev === currentProject.images.length - 1 ? 0 : prev + 1);
    }
  };

  const prevImage = () => {
    if (currentProject?.images) {
      setCurrentImageIndex(prev => prev === 0 ? currentProject.images.length - 1 : prev - 1);
    }
  };

  const projectsWithImages = projects.filter(project => 
    project.allProjectImages && project.allProjectImages.length > 0
  );

  return (
    <>
      <div 
        className={`archive-overlay ${isOpen ? 'open' : ''}`}
      >
        
        <div className="archive-content site-text" style={{
          padding: 'calc(2rem + -3px) 5px 4px',
          minHeight: '100vh'
        }}>
          {projectsLoading ? (
            <div></div>
          ) : projectsWithImages.length === 0 ? (
            <p className="no-projects">No projects found.</p>
          ) : (
            <div className="archive-projects-container">
              {projectsWithImages.map((project, index) => {
                return (
                  <div 
                    key={project._id}
                    className="archive-project-block"
                    style={{ 
                      marginBottom: '40px',
                      marginTop: '1.5rem',
                      paddingTop: '10px',
                     
                      display: 'flex',
                      alignItems: 'flex-start',
                      width: '100%'
                    }}
                  >
                    {/* Project title on the left (20% width) */}
                    <div className="archive-project-title site-text" style={{ 
                      fontSize: '1.25rem',
                      width: '21%',
                      paddingRight: '20px',
                      display: 'flex',
                      flexDirection: 'column',
                      lineHeight: '1.2'
                    }}>
                      <span>{projectNumbers[project._id]}</span>
                      <span>{project.title}</span>
                      <span>{project.year}</span>
                    </div>
                    
                    {/* Images grid on the right (80% width) */}
                    <div className="archive-images-grid" style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '10px',
                      width: '80%',
                      alignItems: 'flex-end',
                      justifyContent: 'flex-start'
                    }}>
                      {project.allProjectImages.map((image, imageIndex) => {
                        if (image._upload || !image.asset) {
                          return (
                            <div key={imageIndex} style={{
                              width: '78px',  // 35% larger than 58px
                              height: '80px',  // 35% larger than 77px
                              backgroundColor: '#f5f5f5',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.7rem',
                              color: '#999'
                            }}>
                              Uploading...
                            </div>
                          );
                        }
                        return (
                          <div
                            key={imageIndex}
                            style={{
                              cursor: 'pointer',
                              overflow: 'hidden',
                              height: '80px',  // 35% larger than 77px
                              flexShrink: 0
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              openGallery(project, imageIndex);
                            }}
                          >
                            <img
                              src={urlFor(image).height(208).quality(90).url()}  // 35% larger than 154px
                              alt={image.alt || `${project.title} image ${imageIndex + 1}`}
                              style={{
                                height: '80px',  // 35% larger than 77px
                                width: 'auto',
                                display: 'block',
                                objectFit: 'cover',
                                objectPosition: 'center'
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Gallery - MOVED OUTSIDE of archive-overlay */}
      {galleryOpen && currentProject && (
        <div className="gallery-overlay" 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '100vw',
            height: '100vh',
            backgroundColor: 'white',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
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
              src={urlFor(currentProject.images[currentImageIndex]).width(2000).quality(95).url()}
              alt={currentProject.title}
              className="gallery-image"
              style={{
                maxHeight: '90vh',
                maxWidth: '75vw',
                objectFit: 'contain'
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          
          {/* Gallery Header */}
   
          <div className="site-text header-item gallery-slide-number" style={{
            position: 'fixed',
            top: '0px',
            left: '7px',
            zIndex: 10000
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
              zIndex: 10000,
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
          <div className="gallery-nav-left" onClick={(e) => { e.stopPropagation(); prevImage(); }} />
          <div className="gallery-nav-right" onClick={(e) => { e.stopPropagation(); nextImage(); }} />
        </div>
      )}
    </>
  );
};

export default ArchiveOverlay;