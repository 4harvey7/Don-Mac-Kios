import coffeeImage from "../assets/donmac/Gemini_Generated_Image_uv40j3uv40j3uv40-removebg-preview 1.png";

function FirstScreen({onOrderNow}) {
    return(
        <>
         <div className="main-products">
                <img src={coffeeImage} alt="Coffee" />
            </div>
            <div className="button-container">
                <button id="btn-order-now" className="order-now-button" onClick={onOrderNow}>
                    Order Now
                </button>
            </div>
        </>
    )
}

export default FirstScreen;