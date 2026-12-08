import { type RefObject, useState } from 'react';
import {
	removeFormat,
	applyFormat,
	useAnchor,
	getActiveFormat,
} from '@wordpress/rich-text';
import type { RichTextValue } from '@wordpress/rich-text';
import { formatUppercase } from '@wordpress/icons';
import {
	RichTextToolbarButton,
	// The control core uses for the block "Letter case" setting; it has no stable export yet.
	// @ts-ignore
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalTextTransformControl as TextTransformControl,
} from '@wordpress/block-editor';
import { Popover, Button } from '@wordpress/components';
import { __ } from '@wordpress/i18n';

import './editor.css';

export const formatName = 'inline-typography-controls/text-transform';

export const settings = {
	title: __( 'Letter case' ),
	tagName: 'span',
	className: 'has-inline-text-transform',
	interactive: false,
	object: false,
	name: formatName,
	attributes: {
		style: 'style',
		inlineTextTransform: 'data-inline-text-transform',
	},
	edit: Edit,
} as const;

type Attributes = { [ K in keyof typeof settings.attributes ]: string };

// @ts-ignore
function Edit( { isActive, onChange, value, contentRef } ) {
	const [ isPopoverVisible, setIsPopoverVisible ] = useState( false );
	const togglePopover = () => {
		setIsPopoverVisible( ( state ) => ! state );
	};
	return (
		<>
			<RichTextToolbarButton
				icon={ formatUppercase }
				title={ settings.title }
				onClick={ togglePopover }
				isActive={ isActive }
				role="menuitemcheckbox"
			/>
			{ isPopoverVisible && (
				<InlineTextTransformUI
					isActive={ isActive }
					value={ value }
					onChange={ onChange }
					onClose={ togglePopover }
					contentRef={ contentRef }
				/>
			) }
		</>
	);
}

type InlineTextTransformUIProps = {
	value: RichTextValue;
	contentRef: RefObject< HTMLElement >;
	onChange: ( value: RichTextValue ) => void;
	onClose: () => void;
	isActive: boolean;
};

function InlineTextTransformUI( {
	value,
	contentRef,
	onChange,
	onClose,
	isActive,
}: InlineTextTransformUIProps ) {
	const activeInlineTextTransformFormat = getActiveFormat(
		value,
		formatName
	);
	// @ts-ignore
	const attributes = activeInlineTextTransformFormat?.attributes as
		Partial< Attributes > | undefined;
	const activeTextTransform = attributes?.inlineTextTransform;

	const popoverAnchor = useAnchor( {
		editableContentElement: contentRef.current,
		// @ts-ignore
		settings: { ...settings, isActive },
	} );

	const onChangeTextTransform = ( textTransform?: string ) => {
		if ( ! textTransform ) {
			onChange( removeFormat( value, formatName ) );
		} else {
			// @ts-ignore
			onChange(
				applyFormat( value, {
					type: formatName,
					// @ts-ignore
					attributes: {
						inlineTextTransform: textTransform,
						style: `text-transform: ${ textTransform };`,
					},
				} )
			);
		}
	};

	return (
		<Popover
			anchor={ popoverAnchor }
			onClose={ onClose }
			className="inline-typography-controls-text-transform-popover"
		>
			<TextTransformControl
				value={ activeTextTransform }
				onChange={ onChangeTextTransform }
			/>
			<div style={ { marginTop: '16px', display: 'flex' } }>
				<Button
					onClick={ () => {
						onChange( removeFormat( value, formatName ) );
					} }
					variant="tertiary"
					style={ { marginLeft: 'auto' } }
				>
					{ __( 'Clear' ) }
				</Button>
			</div>
		</Popover>
	);
}
