import { useMemo, useState } from 'react'
import { PawPrint } from 'lucide-react'
import { AppToolbar } from '@/components/AppToolbar'

interface Pet {
    id: string
    name: string
    note?: string
    cover?: string
    images: string[]
}

const PETS: Pet[] = [

    {
        id: 'yurei',
        name: 'Gordito Yurei',
        note: 'vaguito gordito',
        cover: '/pets/yurei/cover.webp',
        images: [
            '/pets/yurei/1.webp',
            '/pets/yurei/2.webp',
            '/pets/yurei/3.webp',
        ],
    },
]

type View = { type: 'folders' } | { type: 'gallery'; petId: string }

function getCover(pet: Pet): string {
    return pet.cover || pet.images[0] || ''
}

function imageSearchName(src: string): string {
    const file = src.split('/').pop() ?? ''
    return file.replace(/\.[^.]+$/, '').toLowerCase()
}

export function PetsApp() {
    const [history, setHistory] = useState<View[]>([{ type: 'folders' }])
    const [historyIndex, setHistoryIndex] = useState(0)
    const [search, setSearch] = useState('')

    const current = history[historyIndex]
    const canGoBack = historyIndex > 0
    const canGoForward = historyIndex < history.length - 1
    const isFolders = current.type === 'folders'

    const navigate = (view: View) => {
        setHistory((h) => [...h.slice(0, historyIndex + 1), view])
        setHistoryIndex((i) => i + 1)
        setSearch('')
    }

    const goBack = () => {
        if (!canGoBack) return
        setHistoryIndex((i) => i - 1)
        setSearch('')
    }

    const goForward = () => {
        if (!canGoForward) return
        setHistoryIndex((i) => i + 1)
        setSearch('')
    }

    const q = search.trim().toLowerCase()

    const selectedPet =
        current.type === 'gallery'
            ? PETS.find((p) => p.id === current.petId) ?? null
            : null

    const filteredPets = useMemo(() => {
        if (!q) return PETS
        return PETS.filter((p) => p.name.toLowerCase().includes(q))
    }, [q])

    const filteredImages = useMemo(() => {
        if (!selectedPet) return []
        const all =
            selectedPet.images.length > 0
                ? selectedPet.images
                : selectedPet.cover
                    ? [selectedPet.cover]
                    : []
        if (!q) return all
        return all.filter((src) => imageSearchName(src).includes(q))
    }, [selectedPet, q])

    return (
        <div className="flex h-full flex-col gap-3">
            <AppToolbar
                canGoBack={canGoBack}
                canGoForward={canGoForward}
                onBack={goBack}
                onForward={goForward}
                searchValue={search}
                onSearchChange={setSearch}
                searchPlaceholder={isFolders ? 'Buscar mascota…' : 'Buscar imagen…'}
                showSearch={isFolders}
                title={selectedPet?.name}
            />

            <div className="min-h-0 flex-1 overflow-auto pr-1">
                {isFolders ? (
                    PETS.length === 0 ? (
                        <EmptyFolders />
                    ) : filteredPets.length === 0 ? (
                        <NoResults label="Ninguna mascota coincide" />
                    ) : (
                        <PetFoldersGrid
                            pets={filteredPets}
                            onOpen={(id) => navigate({ type: 'gallery', petId: id })}
                        />
                    )
                ) : selectedPet ? (
                    filteredImages.length === 0 ? (
                        <NoResults
                            label={
                                selectedPet.images.length === 0 && !selectedPet.cover
                                    ? 'Esta mascota aún no tiene fotos'
                                    : 'Ninguna imagen coincide'
                            }
                        />
                    ) : (
                        <PetGallery images={filteredImages} />
                    )
                ) : (
                    <NoResults label="Mascota no encontrada" />
                )}
            </div>
        </div>
    )
}

function PetFoldersGrid({
    pets,
    onOpen,
}: {
    pets: Pet[]
    onOpen: (id: string) => void
}) {
    return (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {pets.map((pet) => {
                const cover = getCover(pet)
                const count = pet.images.length
                return (
                    <button
                        key={pet.id}
                        type="button"
                        onClick={() => onOpen(pet.id)}
                        className="group flex flex-col items-center gap-2 rounded-[26px] p-2 transition duration-200 hover:bg-white/20 active:scale-[0.98]"
                    >
                        <div className="relative aspect-square w-full overflow-hidden rounded-[22px] border border-white/60 bg-white/35 shadow-[0_8px_20px_-6px_rgba(2,32,71,0.35),inset_0_1px_0_rgba(255,255,255,0.85)] transition duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[0_12px_26px_-8px_rgba(2,32,71,0.42)]">
                            {cover ? (
                                <img
                                    src={cover}
                                    alt={pet.name}
                                    loading="lazy"
                                    className="size-full object-cover transition duration-300 group-hover:scale-105"
                                />
                            ) : (
                                <div className="flex size-full items-center justify-center">
                                    <PawPrint className="size-10 text-slate-500/60" />
                                </div>
                            )}
                            {count > 0 && (
                                <span className="absolute bottom-1.5 right-1.5 rounded-full bg-slate-900/70 px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-[0_1px_2px_rgba(0,0,0,0.35)] backdrop-blur-sm">
                                    {count}
                                </span>
                            )}
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-semibold text-slate-900">{pet.name}</p>
                            {pet.note && (
                                <p className="line-clamp-1 text-[11px] text-slate-600">
                                    {pet.note}
                                </p>
                            )}
                        </div>
                    </button>
                )
            })}
        </div>
    )
}

function PetGallery({ images }: { images: string[] }) {
    return (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {images.map((src) => (
                <div
                    key={src}
                    className="aspect-square overflow-hidden rounded-[20px] border border-white/60 bg-white/35 shadow-[0_8px_20px_-6px_rgba(2,32,71,0.35),inset_0_1px_0_rgba(255,255,255,0.85)]"
                >
                    <img
                        src={src}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition duration-300 hover:scale-105"
                    />
                </div>
            ))}
        </div>
    )
}

function EmptyFolders() {
    return (
        <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <PawPrint className="size-10 text-slate-600/70" />
            <p className="text-sm font-semibold text-slate-800">
                Aún no hay mascotas 🐾
            </p>
            <p className="max-w-sm text-xs leading-relaxed text-slate-600">
                Coloca las fotos en{' '}
                <code className="rounded bg-white/50 px-1">public/pets/</code> y añade
                cada mascota a la lista{' '}
                <code className="rounded bg-white/50 px-1">PETS</code> dentro de{' '}
                <code className="rounded bg-white/50 px-1">src/apps/PetsApp.tsx</code>{' '}
                con <code className="rounded bg-white/50 px-1">id</code>,{' '}
                <code className="rounded bg-white/50 px-1">name</code>, una{' '}
                <code className="rounded bg-white/50 px-1">cover</code> opcional y un
                array de <code className="rounded bg-white/50 px-1">images</code>.
            </p>
        </div>
    )
}

function NoResults({ label }: { label: string }) {
    return (
        <div className="flex h-full flex-col items-center justify-center gap-1 text-center">
            <p className="text-sm font-semibold text-slate-800">{label}</p>
            <p className="text-xs text-slate-600">Prueba con otro término</p>
        </div>
    )
}