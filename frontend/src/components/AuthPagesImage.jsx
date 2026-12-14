import './AuthPagesImage.css'

export const AuthPagesImage = () => {
    return (
        <div className="auth-img-container">
            <img className='auth-logo' src={'../../public/newLogos/full-logo-cropped-thicker.png'}></img>

            <img className='auth-img' src={'../../public/auth-img.png'}></img>
        </div>
    )
}