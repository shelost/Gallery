<script>
    import { writable } from 'svelte/store'
    import { activeImage, showPreview } from '$lib/store';
    import {
		blur,
		crossfade,
		draw,
		fade,
		fly,
		scale,
		slide
	} from 'svelte/transition';

    export let images = []
    export let col = 3

    let Preview

    let preview = writable(false)
    let active = writable(null)

    function handleClick(event, image, index){
        showPreview.set(true)
        activeImage.set(image)
    }

    function closeModal(event) {
		// Only close the modal if the click was on the background (not the modal itself)
		if (event.target.id === 'pop') {
			showPreview.set(false)
		}else{
			//goto(`/${$selected.slug}`, {noScroll: true})
		}
	}

</script>


<div class = 'gallery grid col-{col}' in:fade>

    {#each images as image, index}

        <div class = 'elem'
            in:fly={{y: 50, delay: 200+index*50}}
            on:click = {(event) => {handleClick(event, image, index)}}
        >
            <img src = '../img/{image.url}.{image.type ? image.type : "png"}' alt = 'Image' loading = 'lazy' decoding = 'async'>
            <p> {image.caption} </p>
        </div>

    {/each}

</div>


<style lang="scss">

    .gallery{
		display: flex;
		margin: 0px 0;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        column-gap: 6px;
        row-gap: 2px;
        transition: 0.2s ease;

        &.col-1{
            grid-template-columns: repeat(1, 1fr);
        }

        &.col-2{
            grid-template-columns: repeat(2, 1fr);
            //gap: 24px;
        }
        

        &.col-4{
            grid-template-columns: repeat(4, 1fr);
            //gap: 24px;
        }

        &.col-6{
            grid-template-columns: repeat(6, 1fr);
        }

        &.col-8{
            column-gap: 3%;
            grid-template-columns: repeat(8, 1fr);
            .elem{
                img{
                    border-radius: 18px;
                }
            }
        }

        .elem{
            width: 100%;
            margin-bottom: 0;
            transition: 0.2s ease;
            img{
                box-shadow: none;
                border-radius: 4px;
                margin-bottom: 6px;
                background: white;
                width: 100%;
                /* Square until the picture arrives, then its own shape: lazy pictures need a size
                   to know whether they are near the screen. */
                aspect-ratio: auto 1 / 1;
            }
            p{
                color: rgba(black, 0.5);
                font-size: 13px;
                font-weight: 500;
                margin: 0;
                margin-bottom: 12px;
            }

            &:hover{
                opacity: 0.99;
            }
        }
	}


	:global(.preview .gallery) {
		column-gap: 8px !important;
		row-gap: 0px !important;
		margin: 0;
       
	}

    :global(.preview .gallery .elem img) {
        border-radius: 4px;
        margin: 0;
    }


    @media screen and (max-width: 800px){
        .gallery{

            display: flex;
            flex-direction: column;
            gap: 32px;
        }
    }


</style>