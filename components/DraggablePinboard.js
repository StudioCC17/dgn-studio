import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useTransform, useSpring } from 'framer-motion';
import { urlFor } from '../lib/sanity';
import Masonry from 'react-masonry-css';
import ArchiveOverlay from './ArchiveOverlay';
import ProjectOverview from './ProjectOverview';

export default function DraggablePinboard({ 
  projects, 
  projectsLoading, 
  archiveOpen, 
  onCloseArchive,
  onHoverProject,
  headerVisible = false,
  studioOpen = false 
}) {
  const [blocks, setBlocks] = useState([]);
  const [blocksVisible, setBlocksVisible] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [splashVisible, setSplashVisible] = useState(false);
  const [splashHasHidden, setSplashHasHidden] = useState(false);

  // Project Overview state
  const [projectOverviewOpen, setProjectOverviewOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Hover state for title display
  const [hoveredProject, setHoveredProject] = useState(null);
  const [hoveredProjectDelayed, setHoveredProjectDelayed] = useState(null);
  const [isClient, setIsClient] = useState(false);

  // Centered project title state
  const [centeredProjectTitle, setCenteredProjectTitle] = useState(null);
  const [scrollTimeout, setScrollTimeout] = useState(null);
  
  // Project list visibility state for fade-in
  const [projectListVisible, setProjectListVisible] = useState(false);
  
  // Track which project is currently most prominent in viewport
  const [activeProjectId, setActiveProjectId] = useState(null);
  
  // Filter state for showing specific project
  const [filteredProjectId, setFilteredProjectId] = useState(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [initialAnimationComplete, setInitialAnimationComplete] = useState(false);
  const [blockDelays, setBlockDelays] = useState({});

  // Mouse position tracking
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Smooth mouse tracking with proper interpolation
  const [smoothMousePos, setSmoothMousePos] = useState({ x: 0, y: 0 });
  const mouseRef = useRef({ x: 0, y: 0 });
  const rafRef = useRef();

  // Debug headerVisible prop
  useEffect(() => {
    console.log('DraggablePinboard - headerVisible prop:', headerVisible);
  }, [headerVisible]);

  // Sync project list visibility with header visibility
  useEffect(() => {
    if (headerVisible) {
      // Small delay to ensure smooth fade-in
      const timer = setTimeout(() => {
        setProjectListVisible(true);
      }, 50);
      return () => clearTimeout(timer);
    } else {
      setProjectListVisible(false);
    }
  }, [headerVisible]);

  useEffect(() => {
    setIsClient(true);
    
    const updateMousePosition = (e) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1
      };
    };

    // Smooth interpolation using requestAnimationFrame - slower and smoother
    const smoothUpdate = () => {
      setSmoothMousePos(prev => ({
        x: prev.x + (mouseRef.current.x - prev.x) * 0.04, // Reduced from 0.08 to 0.04 for smoother movement
        y: prev.y + (mouseRef.current.y - prev.y) * 0.04
      }));
      rafRef.current = requestAnimationFrame(smoothUpdate);
    };

    window.addEventListener('mousemove', updateMousePosition);
    rafRef.current = requestAnimationFrame(smoothUpdate);
    
    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Smooth mouse movement - Single layer of smoothing
  const smoothX = useSpring(mousePos.x, { stiffness: 60, damping: 20 });
  const smoothY = useSpring(mousePos.y, { stiffness: 60, damping: 20 });

  // Transform mouse position - create overflow area for movement
  const canvasX = useTransform(smoothX, [-1, 1], [-100, 100]);
  const canvasY = useTransform(smoothY, [-1, 1], [-50, 50]);

  // Generate blocks with much more varied sizes for masonry
  const generateBlocks = (projectData) => {
    console.log('=== GENERATING BLOCKS ===');
    console.log('Input projects:', projectData.length);
    
    const allMedia = [];
    
    // Use consistent seed for project numbers
    const projectNumbers = {};
    projectData.forEach((project, index) => {
      console.log(`Processing project ${index + 1}: ${project.title}`);
      
      if (!projectNumbers[project._id]) {
        // Use project index + hash of _id for consistent number generation
        const seed = index + project._id.length;
        projectNumbers[project._id] = 10 + (seed * 7) % 90; // Two digit number (10-99)
      }
      
      // Store project number on the project itself for use in other components
      project.projectNumber = projectNumbers[project._id];
      
      // Collect all media for this project
      const projectMedia = [];
      
      // Add front page images (using frontPageImages field)
      if (project.frontPageImages && project.frontPageImages.length > 0) {
        const originalImages = project.frontPageImages.filter(img => !img._upload && img.asset);
        console.log(`  - Found ${originalImages.length} valid front page images for ${project.title}`);
        originalImages.forEach((image, imgIndex) => {
          projectMedia.push({ 
            asset: image, 
            project, 
            title: project.title,
            projectNumber: projectNumbers[project._id],
            type: 'image'
          });
        });
      }
      
      // Add video files
      if (project.videoFiles && project.videoFiles.length > 0) {
        const validVideos = project.videoFiles.filter(video => video.asset);
        console.log(`  - Found ${validVideos.length} valid video files for ${project.title}`);
        validVideos.forEach((video, vidIndex) => {
          projectMedia.push({ 
            asset: video, 
            project, 
            title: project.title,
            projectNumber: projectNumbers[project._id],
            type: 'video'
          });
        });
      }
      
      // Add video URLs
      if (project.videoUrls && project.videoUrls.length > 0) {
        console.log(`  - Found ${project.videoUrls.length} video URLs for ${project.title}`);
        project.videoUrls.forEach((videoUrl, urlIndex) => {
          projectMedia.push({ 
            asset: videoUrl, 
            project, 
            title: project.title,
            projectNumber: projectNumbers[project._id],
            type: 'videoUrl'
          });
        });
      }
      
      // Distribute videos evenly within this project's media
      if (projectMedia.length > 0) {
        const projectVideos = projectMedia.filter(item => item.type !== 'image');
        const projectImages = projectMedia.filter(item => item.type === 'image');
        
        if (projectVideos.length > 0 && projectImages.length > 0) {
          console.log(`  - Distributing ${projectVideos.length} videos among ${projectMedia.length} total items for ${project.title}`);
          
          // Create randomized positions for videos within this project
          const totalPositions = projectMedia.length;
          const videoPositions = [];
          
          // Generate random positions ensuring even distribution
          if (projectVideos.length === 1) {
            // For single video, place randomly but not at extremes
            const minPos = Math.floor(totalPositions * 0.2);
            const maxPos = Math.floor(totalPositions * 0.8);
            videoPositions.push(Math.floor(Math.random() * (maxPos - minPos)) + minPos);
          } else {
            // For multiple videos, create segments and randomize within each
            const segmentSize = Math.floor(totalPositions / projectVideos.length);
            for (let v = 0; v < projectVideos.length; v++) {
              const segmentStart = v * segmentSize;
              const segmentEnd = Math.min((v + 1) * segmentSize, totalPositions);
              const randomInSegment = Math.floor(Math.random() * (segmentEnd - segmentStart)) + segmentStart;
              videoPositions.push(randomInSegment);
            }
          }
          
          // Sort positions to maintain order
          videoPositions.sort((a, b) => a - b);
          
          // Build the distributed array with randomized video positions
          const distributedProjectMedia = [];
          let videoIndex = 0;
          let imageIndex = 0;
          
          for (let i = 0; i < projectMedia.length; i++) {
            if (videoPositions.includes(i) && videoIndex < projectVideos.length) {
              distributedProjectMedia.push(projectVideos[videoIndex]);
              videoIndex++;
            } else if (imageIndex < projectImages.length) {
              distributedProjectMedia.push(projectImages[imageIndex]);
              imageIndex++;
            }
          }
          
          // Add the distributed media to the main array
          allMedia.push(...distributedProjectMedia);
          
          console.log(`  - Random video positions in ${project.title}:`, videoPositions);
        } else {
          // No videos or no images, just add all media as-is
          allMedia.push(...projectMedia);
        }
      }
      
      if (projectMedia.length === 0) {
        console.log(`  - No media found for ${project.title}`);
      }
    });

    console.log('Total media items collected:', allMedia.length);
    console.log('Media breakdown:');
    const mediaCounts = { images: 0, videos: 0, videoUrls: 0 };
    const projectCounts = {};
    allMedia.forEach(item => {
      if (item.type === 'image') mediaCounts.images++;
      else if (item.type === 'video') mediaCounts.videos++;
      else if (item.type === 'videoUrl') mediaCounts.videoUrls++;
      
      projectCounts[item.title] = (projectCounts[item.title] || 0) + 1;
    });
    console.log('Media types:', mediaCounts);
    console.log('Projects represented:', projectCounts);
    console.log('=== END GENERATING BLOCKS ===');
    
    // Media is already distributed per-project, so use as-is
    const orderedMedia = allMedia;
    
    // Enhanced image sizing with much larger images
    const imageSizeCategories = [
      { width: 250, height: 188, category: 'xsmall' },   // Extra small
      { width: 350, height: 263, category: 'small' },    // Small size
      { width: 500, height: 375, category: 'medium' },   // Medium size
      { width: 650, height: 488, category: 'large' },    // Large size
      { width: 850, height: 638, category: 'xlarge' },   // Extra large
      { width: 1100, height: 825, category: 'xxlarge' }, // XX large
      { width: 1300, height: 975, category: 'huge' }     // Huge
    ];

    // Video sizes - Same proportions including huge sizes
    const videoSizeCategories = [
      { width: 250, height: 188, category: 'xsmall' },
      { width: 350, height: 263, category: 'small' },
      { width: 500, height: 375, category: 'medium' },
      { width: 650, height: 488, category: 'large' },
      { width: 850, height: 638, category: 'xlarge' },
      { width: 1100, height: 825, category: 'xxlarge' },
      { width: 1300, height: 975, category: 'huge' }
    ];

    // Weighted size selection with more variety including huge images
    const getWeightedSize = (sizeCategories) => {
      const weights = [0.15, 0.20, 0.25, 0.20, 0.10, 0.07, 0.03]; // More balanced distribution
      const random = Math.random();
      
      if (random < weights[0]) return sizeCategories[0]; // xsmall
      if (random < weights[0] + weights[1]) return sizeCategories[1]; // small
      if (random < weights[0] + weights[1] + weights[2]) return sizeCategories[2]; // medium
      if (random < weights[0] + weights[1] + weights[2] + weights[3]) return sizeCategories[3]; // large
      if (random < weights[0] + weights[1] + weights[2] + weights[3] + weights[4]) return sizeCategories[4]; // xlarge
      if (random < weights[0] + weights[1] + weights[2] + weights[3] + weights[4] + weights[5]) return sizeCategories[5]; // xxlarge
      return sizeCategories[6]; // huge
    };

    // Don't duplicate - just use the actual media in order
    const basePattern = [];
    
    // Anti-bunching size distribution - prevent consecutive same sizes both in sequence and in columns
    let lastSizeCategory = null;
    let consecutiveSameSize = 0;
    const recentSizes = []; // Track recent sizes for better distribution
    const maxRecentSize = 6; // Look back at last 6 items to avoid clustering
    
    orderedMedia.forEach((mediaData, i) => {
      // Choose size categories based on media type
      const sizeCategories = mediaData.type === 'image' ? imageSizeCategories : videoSizeCategories;
      
      let selectedSize;
      let attempts = 0;
      const maxAttempts = 20; // Increased attempts for better distribution
      
      do {
        // Weighted size selection favoring large images
        selectedSize = getWeightedSize(sizeCategories);
        attempts++;
        
        // Break if we've tried too many times (fallback)
        if (attempts >= maxAttempts) break;
        
        // Check if this size appears in recent items (stronger anti-clustering)
        const appearsInRecent = recentSizes.some(recent => recent.category === selectedSize.category);
        
        // Check if this size is the same as the last one
        const isSameAsLast = lastSizeCategory && selectedSize.category === lastSizeCategory;
        
        // Reject if same as last OR appears too frequently in recent items
        if (isSameAsLast || (appearsInRecent && recentSizes.length >= 3)) {
          continue; // Try again with a different size
        }
        
        // Accept this size
        break;
        
      } while (attempts < maxAttempts);
      
      // Update tracking
      recentSizes.push(selectedSize);
      if (recentSizes.length > maxRecentSize) {
        recentSizes.shift(); // Remove oldest item
      }
      
      if (lastSizeCategory && selectedSize.category === lastSizeCategory) {
        consecutiveSameSize++;
      } else {
        consecutiveSameSize = 0;
      }
      lastSizeCategory = selectedSize.category;
      
      // Debug: log size distribution
      console.log(`🎯 Item ${i} (${mediaData.type}):`, selectedSize.width, 'x', selectedSize.height, selectedSize.category, `(consecutive: ${consecutiveSameSize})`);
      
      // Mix of alignments for more dynamic layout
      const alignmentOptions = ['left', 'center'];
      const randomAlignment = alignmentOptions[Math.floor(Math.random() * alignmentOptions.length)];
      
      // Increased spacing with more variation - more negative space
      const clusterSizes = [2, 3, 4]; // Smaller cluster sizes for more breaks
      const tightSpacing = [15, 20, 25, 30]; // Increased tight spacing within clusters
      const clusterBreaks = [60, 80, 100, 120, 140]; // Much larger breaks between clusters
      
      let currentClusterSize = 0;
      let currentClusterTarget = clusterSizes[Math.floor(Math.random() * clusterSizes.length)];
      let spacingForThisItem;
      
      if (currentClusterSize < currentClusterTarget - 1) {
        // Still within a cluster - use tight spacing
        spacingForThisItem = tightSpacing[Math.floor(Math.random() * tightSpacing.length)];
        currentClusterSize++;
      } else {
        // End of cluster - use larger break spacing and start new cluster
        spacingForThisItem = clusterBreaks[Math.floor(Math.random() * clusterBreaks.length)];
        currentClusterSize = 0;
        currentClusterTarget = clusterSizes[Math.floor(Math.random() * clusterSizes.length)];
      }
      
      const randomSpacing = spacingForThisItem;
      
      basePattern.push({
        id: `base-${i}`,
        ...mediaData,
        width: selectedSize.width,
        height: selectedSize.height,
        category: selectedSize.category,
        projectNumber: mediaData.projectNumber,
        title: mediaData.title, // Make sure title is included
        alignment: randomAlignment,
        spacing: randomSpacing
      });
    });

    return basePattern;
  };

  // Handle project filter click
  const handleProjectFilterClick = (projectId) => {
    if (isTransitioning || !initialAnimationComplete) return; // Prevent clicks during transition or initial animation
    
    setIsTransitioning(true);
    
    // Generate random delays for each block for staggered effect
    const delays = {};
    blocks.forEach((block, i) => {
      // Random delay between 0 and 0.3 seconds for fade effect
      delays[i] = Math.random() * 0.3;
    });
    setBlockDelays(delays);
    
    // Fade out all blocks first
    setBlocksVisible(false);
    
    setTimeout(() => {
      // Scroll to top while blocks are invisible
      const container = document.querySelector('.pinboard-main-container');
      if (container) {
        container.scrollTop = 0;
      }
      
      // After fade out, update filter
      if (filteredProjectId === projectId) {
        // Clearing filter - show all
        setFilteredProjectId(null);
      } else {
        // Setting new filter
        setFilteredProjectId(projectId);
      }
      
      // Generate new random delays for fade in
      const newDelays = {};
      blocks.forEach((block, i) => {
        newDelays[i] = Math.random() * 0.3;
      });
      setBlockDelays(newDelays);
      
      // Then fade back in
      setTimeout(() => {
        setBlocksVisible(true);
        setIsTransitioning(false);
      }, 100);
    }, 900); // Wait for fade out to complete (600ms + 300ms max delay)
  };

  // Handle splash screen based on scroll or click
  useEffect(() => {
    // Only set up listeners after projects are loaded and blocks are visible
    if (projectsLoading || blocks.length === 0) {
      return;
    }
    
    // Fade in DGN text after a small delay
    const fadeInTimer = setTimeout(() => {
      setSplashVisible(true);
    }, 100);
    
    const hideSplash = () => {
      if (!splashHasHidden) {
        // Start fading out splash
        setSplashVisible(false);
        // Wait for fade animation to complete before removing
        setTimeout(() => {
          setSplashHasHidden(true);
        }, 400); // Adjusted to match 0.35s fade
      }
    };
    
    const handleScroll = () => {
      const container = document.querySelector('.pinboard-main-container');
      if (container && !splashHasHidden) {
        const scrollTop = container.scrollTop;
        if (scrollTop > 200) {
          hideSplash();
        }
      }
    };
    
    const handleClick = () => {
      hideSplash();
    };

    // Set up listeners after a short delay to ensure DOM is ready
    const setupTimer = setTimeout(() => {
      const container = document.querySelector('.pinboard-main-container');
      if (container) {
        container.addEventListener('scroll', handleScroll);
        // Check initial scroll position
        const initialScrollTop = container.scrollTop;
        if (initialScrollTop > 200) {
          hideSplash();
        }
      }
      // Add click listener to entire document
      document.addEventListener('click', handleClick);
    }, 200);
    
    return () => {
      clearTimeout(fadeInTimer);
      clearTimeout(setupTimer);
      const container = document.querySelector('.pinboard-main-container');
      if (container) {
        container.removeEventListener('scroll', handleScroll);
      }
      document.removeEventListener('click', handleClick);
    };
  }, [splashHasHidden, projectsLoading, blocks.length]); // Add dependencies

  // Initialize blocks when projects are loaded
  useEffect(() => {
    if (!projectsLoading && projects.length > 0) {
      console.log('🚀 DraggablePinboard using shared project data:', projects.length, 'projects');
      
      // Always generate blocks for ALL projects
      const generatedBlocks = generateBlocks(projects);
      setBlocks(generatedBlocks);
      
      // Show blocks after 1.5 seconds for nice fade-in effect
      setTimeout(() => {
        setBlocksVisible(true);
        // Mark initial animation as complete after stagger animation finishes
        // 1.1s is the longest stagger delay in CSS
        setTimeout(() => {
          setInitialAnimationComplete(true);
        }, 1100);
      }, 1500);
    }
  }, [projects, projectsLoading]); // Keep it simple - only regenerate when projects change

  // Detect which project is in the center of viewport
  useEffect(() => {
    let lastProject = null;
    let fadeTimer = null;
    
    const handleScroll = () => {
      // Get viewport center
      const viewportCenter = window.innerHeight / 2;
      
      // Find all blocks and check which project is in center
      const blockElements = document.querySelectorAll('.pinboard-block');
      let currentProjectInView = null;
      
      // Track scores for each project (sum of all its blocks' scores)
      const projectScores = {};
      
      blockElements.forEach((element) => {
        const rect = element.getBoundingClientRect();
        const projectTitle = element.getAttribute('data-project-title');
        
        if (projectTitle && projectTitle !== 'null' && projectTitle !== 'undefined') {
          // Only consider blocks that are at least partially visible
          if (rect.bottom > 0 && rect.top < window.innerHeight) {
            const elementCenter = rect.top + rect.height / 2;
            const distanceFromCenter = Math.abs(elementCenter - viewportCenter);
            
            // Score based on proximity (closer = higher score)
            // Using exponential decay for smoother transitions
            const score = Math.max(0, Math.exp(-distanceFromCenter / 200));
            
            const block = blocks.find(b => b.title === projectTitle);
            if (block && block.project) {
              const projectId = block.project._id;
              if (!projectScores[projectId]) {
                projectScores[projectId] = {
                  totalScore: 0,
                  title: projectTitle
                };
              }
              projectScores[projectId].totalScore += score;
            }
          }
        }
      });
      
      // Find the project with the highest total score
      let bestProjectId = activeProjectId;
      let bestScore = 0;
      
      Object.entries(projectScores).forEach(([projectId, data]) => {
        if (data.totalScore > bestScore) {
          bestScore = data.totalScore;
          bestProjectId = projectId;
          currentProjectInView = data.title;
        }
      });
      
      // Only switch if the new project has significantly higher score (hysteresis)
      // This prevents flickering between projects
      if (bestProjectId && bestProjectId !== activeProjectId) {
        const currentScore = projectScores[activeProjectId]?.totalScore || 0;
        const threshold = currentScore * 1.2; // Need 20% more score to switch
        
        if (bestScore > threshold) {
          setActiveProjectId(bestProjectId);
        }
      } else if (!activeProjectId && bestProjectId) {
        // Set initial project
        setActiveProjectId(bestProjectId);
      }
      
      // Handle centered title display (existing functionality)
      if (currentProjectInView && currentProjectInView !== lastProject) {
        lastProject = currentProjectInView;
        
        // Clear any existing timer
        if (fadeTimer) clearTimeout(fadeTimer);
        
        // Show the title
        setCenteredProjectTitle(currentProjectInView);
        
        // Hide after 2 seconds
        fadeTimer = setTimeout(() => {
          setCenteredProjectTitle(null);
        }, 2000);
      }
    };
    
    // Set initial project on mount
    if (!activeProjectId && blocks.length > 0 && blocks[0].project) {
      setActiveProjectId(blocks[0].project._id);
    }
    
    // Add scroll listener to the pinboard container
    const container = document.querySelector('.pinboard-main-container');
    if (container) {
      container.addEventListener('scroll', handleScroll);
      
      // Check initial state immediately
      handleScroll();
      
      return () => {
        container.removeEventListener('scroll', handleScroll);
        if (fadeTimer) clearTimeout(fadeTimer);
      };
    }
  }, [blocks, activeProjectId]); // Added activeProjectId back to dependencies

  // State for tracking current project index
  const [currentProjectIndex, setCurrentProjectIndex] = useState(null);

  // Open Project Overview instead of gallery
  const openProjectOverview = (index) => {
    console.log('=== OPENING PROJECT OVERVIEW ===');
    console.log('Opening project overview for index:', index);
    
    const block = blocks[index];
    console.log('Block found:', block);
    
    if (!block) {
      console.error('No block found at index:', index);
      return;
    }
    
    if (!block.project) {
      console.error('No project found in block:', block);
      return;
    }
    
    console.log('Block project:', block.project.title);
    
    // Add the project number to the project data
    const projectWithNumber = {
      ...block.project,
      projectNumber: block.projectNumber
    };
    
    setSelectedProject(projectWithNumber);
    setCurrentProjectIndex(index);
    setProjectOverviewOpen(true);
  };

  const closeProjectOverview = () => {
    setProjectOverviewOpen(false);
    // Delay removing the project to allow fade out animation
    setTimeout(() => {
      setSelectedProject(null);
      setCurrentProjectIndex(null);
    }, 300);
  };

  const handleNextProject = () => {
    console.log('=== NEXT PROJECT CLICKED ===');
    console.log('Current index:', currentProjectIndex);
    
    if (currentProjectIndex === null || !blocks[currentProjectIndex]) {
      console.error('No current project index');
      return;
    }
    
    const currentProjectId = blocks[currentProjectIndex].project._id;
    console.log('Current project ID:', currentProjectId);
    
    // Find the next block with a DIFFERENT project
    let nextIndex = currentProjectIndex + 1;
    
    // Look for next valid project with a different ID
    while (nextIndex < blocks.length) {
      const nextBlock = blocks[nextIndex];
      console.log(`Checking block ${nextIndex}:`, nextBlock?.type, nextBlock?.title);
      
      if (nextBlock && nextBlock.project && nextBlock.project._id !== currentProjectId && nextBlock.type === 'image') {
        // Found next different project
        console.log('Found next project:', nextBlock.project.title);
        const projectWithNumber = {
          ...nextBlock.project,
          projectNumber: nextBlock.projectNumber
        };
        setSelectedProject(projectWithNumber);
        setCurrentProjectIndex(nextIndex);
        return;
      }
      nextIndex++;
    }
    
    // If we reach here, wrap around to the first project
    console.log('Wrapping to first project');
    let firstIndex = 0;
    while (firstIndex < blocks.length) {
      const firstBlock = blocks[firstIndex];
      // Find the first block with a different project ID (or same if there's only one project)
      if (firstBlock && firstBlock.project && firstBlock.type === 'image' && 
          (firstBlock.project._id !== currentProjectId || firstIndex < currentProjectIndex)) {
        console.log('Found first project:', firstBlock.project.title);
        const projectWithNumber = {
          ...firstBlock.project,
          projectNumber: firstBlock.projectNumber
        };
        setSelectedProject(projectWithNumber);
        setCurrentProjectIndex(firstIndex);
        return;
      }
      firstIndex++;
    }
  };

  const handlePrevProject = () => {
    console.log('=== PREVIOUS PROJECT CLICKED ===');
    console.log('Current index:', currentProjectIndex);
    
    if (currentProjectIndex === null || !blocks[currentProjectIndex]) {
      console.error('No current project index');
      return;
    }
    
    const currentProjectId = blocks[currentProjectIndex].project._id;
    console.log('Current project ID:', currentProjectId);
    
    // Find the previous block with a DIFFERENT project
    let prevIndex = currentProjectIndex - 1;
    
    // Look for previous valid project with a different ID
    while (prevIndex >= 0) {
      const prevBlock = blocks[prevIndex];
      console.log(`Checking block ${prevIndex}:`, prevBlock?.type, prevBlock?.title);
      
      if (prevBlock && prevBlock.project && prevBlock.project._id !== currentProjectId && prevBlock.type === 'image') {
        // Found previous different project
        console.log('Found previous project:', prevBlock.project.title);
        const projectWithNumber = {
          ...prevBlock.project,
          projectNumber: prevBlock.projectNumber
        };
        setSelectedProject(projectWithNumber);
        setCurrentProjectIndex(prevIndex);
        return;
      }
      prevIndex--;
    }
    
    // If we reach here, wrap around to the last project
    console.log('Wrapping to last project');
    let lastIndex = blocks.length - 1;
    while (lastIndex >= 0) {
      const lastBlock = blocks[lastIndex];
      // Find the last block with a different project ID (or same if there's only one project)
      if (lastBlock && lastBlock.project && lastBlock.type === 'image' && 
          (lastBlock.project._id !== currentProjectId || lastIndex > currentProjectIndex)) {
        console.log('Found last project:', lastBlock.project.title);
        const projectWithNumber = {
          ...lastBlock.project,
          projectNumber: lastBlock.projectNumber
        };
        setSelectedProject(projectWithNumber);
        setCurrentProjectIndex(lastIndex);
        return;
      }
      lastIndex--;
    }
  };

  // Show loading state
  if (projectsLoading) {
    return <div className="pinboard-main-container"></div>;
  }

  return (
    <>
      {/* Splash Screen - Only show if not hidden yet */}
      {!splashHasHidden && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'transparent',
            zIndex: 10000,
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            display: 'none'
          }}
        >
          <div style={{
            fontSize: 'calc(1.15rem * 4)',
            fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
            fontWeight: 400,
            letterSpacing: -2,
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
            opacity: splashVisible ? 1 : 0,
            transition: 'opacity 0.35s ease' // Updated to 0.35s
          }}>
            DGN
          </div>
        </div>
      )}

      {/* Centered project title - Outside scrollable container */}
     
      
      {/* Projects list - Bottom left - Only visible when not in overlays */}
      {projects.length > 0 && !archiveOpen && !projectOverviewOpen && !studioOpen && (
        <div style={{
          position: 'fixed',
          bottom: '15px',
          left: '10px',
          zIndex: 9998,
          fontSize: '1.35rem',
          fontFamily: "'ABC Arizona Mix', Arial, sans-serif",
          fontWeight: 400,
          lineHeight: 1.2,
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
          maxWidth: 'calc(100vw - 20px)',
          opacity: projectListVisible ? 1 : 0,
          transition: 'opacity 0.25s ease',
          mixBlendMode: 'exclusion'
        }}>
          {projects.map((project, index) => {
            // Determine if this project should be italicized
            // Priority: filtered project > scroll-based active project
            const shouldItalicize = filteredProjectId 
              ? filteredProjectId === project._id 
              : activeProjectId === project._id;
            
            return (
              <span 
                key={project._id}
                onClick={() => handleProjectFilterClick(project._id)}
                style={{
                  fontStyle: shouldItalicize ? 'italic' : 'normal',
                  color: filteredProjectId && filteredProjectId !== project._id 
                    ? '#666' 
                    : 'white',
                  mixBlendMode: 'exclusion',
                  cursor: 'pointer',
                  pointerEvents: 'auto',
                  transition: 'color 0.3s ease, font-style 0.3s ease'
                }}
              >
                {project.title}
                {index < projects.length - 1 && ', '}
              </span>
            );
          })}
        </div>
      )}
      
      <div className="pinboard-main-container">
        <div className="pinboard-content-wrapper" style={{
          width: '100%', // Changed from 115% to 100% to fit within screen
          minHeight: '200vh',
          padding: `85px 20px 50px`, // 15px top initially, 50px when header visible
          maxWidth: 'none',
          margin: '0 auto',
          transform: 'translateX(0%)', // Centered, no offset
          transition: 'padding-top 0.3s ease' // Smooth transition matching header animation
        }}>
          {/* Hover title removed */}

          {/* Static grid without mouse movement */}
          <div>
            <Masonry
              breakpointCols={{
                default: 3, // Back to 3 columns
                1200: 3,    // Back to 3 columns
                900: 2,     // Keep at 2 columns
                600: 1      // Keep at 1 column for mobile
              }}
              className="masonry-grid-increased-spacing"
              columnClassName="masonry-grid-column-increased-spacing"
            >
              {blocks.map((block, i) => {
                if (!block) return null;
                
                // Check if this block should be shown based on filter
                const shouldShowBlock = !filteredProjectId || 
                  (block.project && block.project._id === filteredProjectId);
                
                // Don't render blocks that should be hidden (this removes them from DOM)
                if (!shouldShowBlock) return null;
                
                // Handle project break blocks
                if (block.type === 'projectBreak') {
                  return (
                    <div
                      key={`block-${i}`}
                      className={`pinboard-block site-text ${blocksVisible ? 'visible' : ''}`}
                      style={{
                        width: `${block.width}px`,
                        height: `${block.height}px`,
                        position: 'relative',
                        marginBottom: `${block.spacing}px`
                      }}
                    >
                      {/* Visible project break - subtle gray background */}
                      <div style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: '#f8f8f8',
                        border: '1px dashed #e0e0e0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.7rem',
                        color: '#ccc'
                      }}>
                        •
                      </div>
                    </div>
                  );
                }
                
                // Handle regular empty blocks
                if (block.type === 'empty') {
                  return (
                    <div
                      key={`block-${i}`}
                      className={`pinboard-block site-text ${blocksVisible ? 'visible' : ''}`}
                      style={{
                        width: `${block.width}px`,
                        height: `${block.height + 20}px`,
                        position: 'relative',
                        marginBottom: `${block.spacing}px`
                      }}
                    >
                      {/* Empty block - just white space */}
                      <div style={{
                        width: '100%',
                        height: '100%',
                        backgroundColor: 'transparent'
                      }} />
                    </div>
                  );
                }
                
                // Regular blocks with assets
                if (!block.asset) return null;
                
                return (
                  <div
                    key={`block-${i}`}
                    className="pinboard-block site-text"
                    data-project-title={block.title}
                    style={{
                      width: `${block.width}px`,
                      height: `${block.height + 20}px`,
                      position: 'relative',
                      marginBottom: `${block.spacing}px`,
                      opacity: blocksVisible ? 1 : 0,
                      transform: blocksVisible ? 'translateY(0)' : 'translateY(20px)',
                      transition: initialAnimationComplete 
                        ? `opacity 0.6s ease ${blockDelays[i] || 0}s, transform 0.6s ease ${blockDelays[i] || 0}s`
                        : `opacity 0.6s ease ${i * 0.1}s, transform 0.6s ease ${i * 0.1}s`,
                      maxWidth: '100%'
                    }}
                    onClick={() => {
                      console.log('Image clicked, opening project overview for index:', i);
                      openProjectOverview(i);
                    }}
                    onMouseEnter={() => {
                      setHoveredProject(block.title);
                      if (onHoverProject) onHoverProject(block.title);
                    }}
                    onMouseLeave={() => {
                      setHoveredProject(null);
                      if (onHoverProject) onHoverProject(null);
                    }}
                  >
                    <div style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      position: 'relative'
                    }}>
                      {/* Render based on media type */}
                      {block.type === 'image' && block.asset.asset ? (
                        <img 
                          src={urlFor(block.asset).width(2000).quality(90).url()}
                          alt={block.title}
                          style={{
                            width: '100%',
                            height: 'auto',
                            maxWidth: '100%',
                            maxHeight: `${block.height}px`,
                            objectFit: 'contain',
                            objectPosition: block.alignment,
                            display: 'block'
                          }}
                          draggable={false}
                        />
                      ) : block.type === 'video' && block.asset.asset ? (
                        <video
                          style={{
                            maxWidth: '100%',
                            maxHeight: `${block.height}px`,
                            objectFit: 'contain',
                            objectPosition: block.alignment,
                            display: 'block',
                            cursor: 'crosshair'
                          }}
                          onClick={() => {
                            console.log('Video clicked, opening project overview for index:', i);
                            openProjectOverview(i);
                          }}
                          controls={false}
                          muted
                          loop
                          autoPlay
                          playsInline
                        >
                          <source src={block.asset.asset.url} type="video/mp4" />
                          Your browser does not support the video tag.
                        </video>
                      ) : block.type === 'videoUrl' ? (
                        <div style={{
                          width: '100%',
                          maxHeight: `${block.height}px`,
                          backgroundColor: '#f0f0f0',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '1px solid #ddd'
                        }}>
                          <div style={{
                            textAlign: 'center',
                            padding: '20px',
                            fontSize: '0.9rem',
                            color: '#666'
                          }}>
                            🎬 Video<br/>
                            <small>{block.asset.caption || 'External Video'}</small>
                          </div>
                        </div>
                      ) : (
                        <div className="pinboard-placeholder" />
                      )}
                      
                      {/* Project number and slide number - positioned below the image */}
                      <div style={{
                        marginTop: '3px',
                        fontSize: '0.825rem',
                        color: 'black',
                        fontFamily: 'ABC Arizona Mix',
                        fontWeight: 400,
                        lineHeight: '1.2',
                        pointerEvents: 'none',
                        display: 'flex',
                        gap: '30px'
                      }}>
                        <span>{block.projectNumber}</span>
                        <span>{i + 1}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </Masonry>
          </div>
        </div>

        {/* Archive Overlay */}
        <ArchiveOverlay 
          isOpen={archiveOpen} 
          onClose={onCloseArchive}
          projects={projects}
          projectsLoading={projectsLoading}
        />
      </div>

      {/* Project Overview - Always rendered, controlled by isOpen */}
      <ProjectOverview 
        project={selectedProject}
        isOpen={projectOverviewOpen}
        onClose={closeProjectOverview}
        onNextProject={handleNextProject}
        onPrevProject={handlePrevProject}
      />
    </>
  );
}