import PageLayout from "./Layout"
import ModelsProvider from "./ModelsProvider"
import { isAdmin } from "../../../helper/auth"


const Models = () => {
  // Don't render if not admin
  if (!isAdmin()) {
    return null
  }

  return (
    <ModelsProvider>
      <PageLayout />
    </ModelsProvider>
  )
}

export default Models