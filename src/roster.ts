import { team, teamGroups, type TeamGroup } from './content.ts'

// Bookmarks and project credits use the original index, even after a group change.
export const anchors = team.map((_, i) => 'equipe-' + (i + 1))
export const rosters = (Object.keys(teamGroups) as TeamGroup[]).map(id => ({
  id,
  ...teamGroups[id],
  members: team.flatMap((person, i) => person.group === id ? [i] : []),
})).filter(group => group.members.length > 0)

export function memberPosition(index: number) {
  const group = rosters.find(row => row.id === team[index].group)!
  const { members } = group
  const position = members.indexOf(index)
  const step = (delta: number) => members[(position + delta + members.length) % members.length]
  return { group, position, step }
}
