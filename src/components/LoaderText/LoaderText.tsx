import './LoaderText.scss'
export const LoaderText=({text="Loading..."})=>{
    return (
        <>
        <div className='loaderText'>
                {text}
        </div>
        </>
    )
}