import { Link } from 'react-router-dom'
import { Button, PageTitle } from '@/design'
import { ActivityBrowser } from './ActivityBrowser'

export default function Library() {
  return (
    <>
      <PageTitle title="素材库" sub="按教学目标找活动。" actions={<Link to="/library/movement"><Button variant="secondary" icon="music">律动音乐</Button></Link>} />
      <ActivityBrowser />
    </>
  )
}
