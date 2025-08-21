import { createClient } from 'next-sanity'
import imageUrlBuilder from '@sanity/image-url'

export const client = createClient({
  projectId: '2tntl8pm',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: true,
})

const builder = imageUrlBuilder(client)

export function urlFor(source) {
  return builder.image(source)
}

export async function getProjects() {
  try {
    const projects = await client.fetch(`
      *[_type == "project"] | order(year desc) {
        _id,
        title,
        location,
        year,
        images,
        videoFiles,
        videoUrls,
        projectDescription,
        slug
      }
    `)
    console.log('Fetched projects:', projects)
    return projects
  } catch (error) {
    console.error('Error fetching projects:', error)
    return []
  }
}

export async function getStudioInfo() {
  try {
    const studioInfo = await client.fetch(`
      *[_type == "studioInfo" && _id == "studioInfo"][0] {
        aboutUs,
        address,
        email,
        phone,
        instagram,
        awards,
        image
      }
    `)
    console.log('Fetched studio info:', studioInfo)
    return studioInfo
  } catch (error) {
    console.error('Error fetching studio info:', error)
    return null
  }
}