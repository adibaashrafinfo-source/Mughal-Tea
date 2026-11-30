interface PolicyPageProps {
  titleBn: string
  titleEn: string
}

export default function PolicyPage({ titleBn, titleEn }: PolicyPageProps) {
  return (
    <main className="p-8">
      <h1>
        {titleBn} / {titleEn}
      </h1>
      <p>Placeholder policy text — pending client review (see CLAUDE.md known assumptions).</p>
    </main>
  )
}
