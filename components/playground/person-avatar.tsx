import Image from "next/image"
import { UserRound } from "lucide-react"

export function PersonAvatar({ avatar, size = 36 }: { avatar?: string; size?: number }) {
  if (!avatar) {
    return <span className="inline-grid shrink-0 place-items-center rounded-full bg-black/5" style={{ width: size, height: size }}>
      <UserRound size={Math.round(size / 2)} aria-hidden="true" />
    </span>
  }
  return <Image src={`/playground/avatars/${avatar}.webp`} alt="" width={size} height={size} className="shrink-0 rounded-full object-cover" />
}
