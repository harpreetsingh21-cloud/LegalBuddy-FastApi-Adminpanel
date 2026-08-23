

export const storageKeys = {
  USER: 'legalbuddy_user',           
  THEME: 'legalbuddy_theme',         
}




export const setUser = (user) => {
  localStorage.setItem(storageKeys.USER, JSON.stringify(user))
}

export const getUser = () => {
  const user = localStorage.getItem(storageKeys.USER)
  return user ? JSON.parse(user) : null
}

export const removeUser = () => {
  const user = getUser()
  localStorage.removeItem(storageKeys.USER)
  if (user) {
    const userFilesKey = `files_${user.email}`
    localStorage.removeItem(userFilesKey)
  }
}



export const getFiles = () => {
  
  const user = getUser()
  if (!user) return [] 
  
  
  const userFilesKey = `files_${user.email}`
  const files = localStorage.getItem(userFilesKey)
  return files ? JSON.parse(files) : []
}

export const addFile = (file) => {
  
  const user = getUser()
  if (!user) {
    console.error('No user logged in')
    return null
  }

  
  const files = getFiles()
  
  
  const newFile = {
    id: Date.now(),
    name: file.name,
    size: file.size,
    type: file.type,
    uploadedAt: new Date().toISOString(),
    content: file.content,
  }
  
  
  files.push(newFile)
  
  
  const userFilesKey = `files_${user.email}`
  localStorage.setItem(userFilesKey, JSON.stringify(files))
  
  return newFile
}

export const removeFile = (id) => {
  
  const user = getUser()
  if (!user) return
  
  
  const files = getFiles()
  const filteredFiles = files.filter((file) => file.id !== id)
  
  
  const userFilesKey = `files_${user.email}`
  localStorage.setItem(userFilesKey, JSON.stringify(filteredFiles))
}


export const getRecentFiles = () => {
  const files = getFiles()
  return files.slice(-5).reverse()
}


export const downloadFile = (file) => {
  if (!file.content) return
  
  
  const link = document.createElement('a')
  link.href = file.content
  link.download = file.name
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}




export const setTheme = (theme) => {
  localStorage.setItem(storageKeys.THEME, theme)
}

export const getTheme = () => {
  return localStorage.getItem(storageKeys.THEME) || 'light'
}




export const dummyFiles = [
  {
    id: 'dummy_1',
    name: 'Contract_Review_Guidelines.pdf',
    size: 2.4,
    type: 'application/pdf',
    uploadedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    isDummy: true,
    label: 'Contract',
  },
  {
    id: 'dummy_2',
    name: 'Case_Law_Analysis_Template.pdf',
    size: 1.8,
    type: 'application/pdf',
    uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    isDummy: true,
    label: 'Analysis',
  },
  {
    id: 'dummy_3',
    name: 'Intellectual_Property_Rights.pdf',
    size: 3.1,
    type: 'application/pdf',
    uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    isDummy: true,
    label: 'IP Law',
  },
  {
    id: 'dummy_4',
    name: 'Compliance_Checklist.pdf',
    size: 0.9,
    type: 'application/pdf',
    uploadedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    isDummy: true,
    label: 'Compliance',
  },
  {
    id: 'dummy_5',
    name: 'Employment_Law_Guide.pdf',
    size: 2.5,
    type: 'application/pdf',
    uploadedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    isDummy: true,
    label: 'Employment',
  },
]
