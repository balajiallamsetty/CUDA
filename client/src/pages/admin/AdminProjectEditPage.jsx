import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  PROJECT_CATEGORY_VALUES,
  CASE_STUDY_TYPES,
  CASE_STUDY_TYPE_VALUES,
  CASE_STUDY_TYPE_LABELS,
} from '@vignak/shared';
import * as api from '../../services/api';
import Button from '../../components/ui/Button';
import { Input, Textarea, Select } from '../../components/ui/Field';
import { Loading } from '../../components/ui/Loading';
import { ErrorState } from '../../components/ui/States';
import { useToast } from '../../components/ui/Toast';
import styles from './AdminPages.module.css';

const empty = {
  title: '',
  category: 'Web',
  projectType: CASE_STUDY_TYPES.CLIENT_CASE_STUDY,
  client: '',
  industry: '',
  duration: '',
  description: '',
  challenge: '',
  solution: '',
  results: '',
  technologies: '',
  deliverables: '',
  images: '',
  externalUrl: '',
  testimonialQuote: '',
  testimonialAuthor: '',
  testimonialRole: '',
  testimonialApproved: false,
  published: false,
  featured: false,
};

export default function AdminProjectEditPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();
  const { push } = useToast();
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isNew) return;
    api.getAdminProject(id)
      .then((res) => {
        const p = res.data;
        if (!p || Array.isArray(p)) {
          setError('This project is unavailable.');
          return;
        }
        setForm({
          ...empty,
          ...p,
          projectType: p.projectType || CASE_STUDY_TYPES.CLIENT_CASE_STUDY,
          technologies: (p.technologies || []).join(', '),
          deliverables: (p.deliverables || []).join(', '),
          images: (p.images || []).join('\n'),
          externalUrl: p.externalUrl || '',
          testimonialQuote: p.testimonial?.quote || '',
          testimonialAuthor: p.testimonial?.author || '',
          testimonialRole: p.testimonial?.role || '',
          testimonialApproved: Boolean(p.testimonial?.approved),
        });
      })
      .catch((err) => setError(err.message || 'Unable to load project'))
      .finally(() => setLoading(false));
  }, [id, isNew]);

  function onChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      category: form.category,
      projectType: form.projectType,
      client: form.client || undefined,
      industry: form.industry || undefined,
      duration: form.duration || undefined,
      description: form.description,
      challenge: form.challenge || undefined,
      solution: form.solution || undefined,
      results: form.results || undefined,
      technologies: String(form.technologies || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      deliverables: String(form.deliverables || '')
        .split(',')
        .map((d) => d.trim())
        .filter(Boolean),
      images: String(form.images || '')
        .split(/\r?\n/)
        .map((u) => u.trim())
        .filter(Boolean),
      externalUrl: form.externalUrl || undefined,
      testimonial: {
        quote: form.testimonialQuote || '',
        author: form.testimonialAuthor || '',
        role: form.testimonialRole || '',
        approved: Boolean(form.testimonialApproved),
      },
      published: Boolean(form.published),
      featured: Boolean(form.featured),
    };
    try {
      if (isNew) {
        const res = await api.createAdminProject(payload);
        push('Project created.', 'success');
        navigate(`/admin/projects/${res.data._id}/edit`);
      } else {
        await api.updateAdminProject(id, payload);
        push('Project saved.', 'success');
      }
    } catch (err) {
      push(err.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Loading />;
  if (error) return <ErrorState description={error} />;

  return (
    <div>
      <Link to="/admin/projects" className="text-sm font-semibold text-accent">← Projects</Link>
      <h1 className="mt-2">{isNew ? 'New case study' : 'Edit case study'}</h1>
      <form className={styles.stack} onSubmit={onSubmit}>
        <Input label="Title" name="title" value={form.title} onChange={onChange} required />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Record type" name="projectType" value={form.projectType} onChange={onChange}>
            {CASE_STUDY_TYPE_VALUES.map((t) => (
              <option key={t} value={t}>{CASE_STUDY_TYPE_LABELS[t]}</option>
            ))}
          </Select>
          <Select label="Category" name="category" value={form.category} onChange={onChange}>
            {PROJECT_CATEGORY_VALUES.map((c) => <option key={c} value={c}>{c}</option>)}
          </Select>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Input label="Client" name="client" value={form.client || ''} onChange={onChange} />
          <Input label="Industry" name="industry" value={form.industry || ''} onChange={onChange} />
          <Input label="Project duration" name="duration" value={form.duration || ''} onChange={onChange} placeholder="e.g. 6 weeks" />
        </div>
        <Textarea label="Summary / Description" name="description" value={form.description} onChange={onChange} required />
        <Textarea label="Business problem / Challenge" name="challenge" value={form.challenge || ''} onChange={onChange} />
        <Textarea label="Solution" name="solution" value={form.solution || ''} onChange={onChange} />
        <Textarea label="Verified results" name="results" value={form.results || ''} onChange={onChange} />
        <Input label="Technologies (comma-separated)" name="technologies" value={form.technologies} onChange={onChange} />
        <Input label="Deliverables (comma-separated)" name="deliverables" value={form.deliverables} onChange={onChange} />
        <Textarea label="Screenshot URLs (one per line)" name="images" value={form.images} onChange={onChange} />
        <Input label="External URL" name="externalUrl" value={form.externalUrl} onChange={onChange} />

        <section className={styles.panel}>
          <h2 className="!font-sans !text-base !font-semibold">Approved testimonial (optional)</h2>
          <div className="mt-3 grid gap-3">
            <Textarea label="Quote" name="testimonialQuote" value={form.testimonialQuote} onChange={onChange} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label="Author" name="testimonialAuthor" value={form.testimonialAuthor} onChange={onChange} />
              <Input label="Author role / organization" name="testimonialRole" value={form.testimonialRole} onChange={onChange} />
            </div>
            <label className="inline-flex min-h-11 items-center gap-2 text-sm">
              <input type="checkbox" name="testimonialApproved" checked={!!form.testimonialApproved} onChange={onChange} />
              Client approved for public display
            </label>
          </div>
        </section>

        <div className="flex flex-wrap gap-6">
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="published" checked={!!form.published} onChange={onChange} /> Published
          </label>
          <label className="inline-flex min-h-11 items-center gap-2 text-sm font-medium">
            <input type="checkbox" name="featured" checked={!!form.featured} onChange={onChange} /> Featured
          </label>
        </div>
        <div className={styles.actions}>
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save project'}</Button>
        </div>
      </form>
    </div>
  );
}
