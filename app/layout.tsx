import '../styles/globals.css'

export const metadata = {
  title: 'Gemini Notepad',
  description: 'Upload a notepad and ask Gemini'
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
