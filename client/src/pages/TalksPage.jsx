import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import Container from '../components/layout/Container';
import Section from '../components/layout/Section';
import PageMeta from '../components/common/PageMeta';
import { Loading } from '../components/ui/Loading';
import { ErrorState } from '../components/ui/States';
import { listTalks } from '../services/talksService';
import { formatTalkDate, talkStatusLabel } from '../utils/format';

export default function TalksPage() {
  const [talks, setTalks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    listTalks()
      .then(setTalks)
      .catch((err) => setError(err.message || 'Unable to load talks'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <PageMeta
        title="Talks"
        description="Upcoming practitioner conversations and campus sessions from CUDA Solutions."
        path="/talks"
      />
      <section className="page-hero">
        <Container>
          <p className="eyebrow">Talks</p>
          <h1>Conversations that connect technology, learning and people.</h1>
          <p className="lead">
            CUDA Talks is currently paused while we prepare our next schedule of campus and online sessions.
          </p>
        </Container>
      </section>
      <Section>
        {loading && <Loading />}
        {!loading && error && (
          <ErrorState title="Talks unavailable" description={error} onRetry={() => window.location.reload()} />
        )}
        {!loading && !error && talks.length === 0 && (
          <div className="rounded-xl border border-line bg-white p-8 shadow-soft">
            <Badge tone="neutral">Upcoming schedule</Badge>
            <h2 className="mt-3 !font-sans !text-2xl !font-semibold text-ink">No talks scheduled yet</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-vignak">
              Upcoming campus and online sessions will be announced here once dates and speakers are confirmed. Talks registration is not currently open.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button as={Link} to="/project-assistance">Explore Project Assistance</Button>
              <Button as={Link} to="/services" variant="secondary">View active services</Button>
              <Button as={Link} to="/contact" variant="ghost">Inquire about a campus session</Button>
            </div>
          </div>
        )}
        {talks.length > 0 && (
          <div className="grid-2">
            {talks.map((talk) => (
              <Card key={talk.id || talk._id} as={Link} to={`/talks/${talk.slug}`} style={{ display: 'block' }}>
                <Badge tone="accent">{talkStatusLabel(talk.status)}</Badge>
                <h2 className="mt-2 !font-sans !text-xl !font-semibold">{talk.title}</h2>
                <p className="muted">{formatTalkDate(talk.date)} · {talk.location}</p>
                <p>{talk.description}</p>
                <p><strong>{talk.speaker?.name}</strong>{talk.speaker?.title ? ` — ${talk.speaker.title}` : ''}</p>
              </Card>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
